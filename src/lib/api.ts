/**
 * Typed client for rahulmalkan-api (payments, student accounts, free library, admin).
 * Base URL comes from VITE_API_URL; every call times out after 15 seconds.
 * Two separate tokens: the admin token lives in sessionStorage, the student token in
 * localStorage. Each is only ever sent to its own routes.
 */

export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5195').replace(/\/+$/, '');
const TIMEOUT = 15_000;
const TOKEN_KEY = 'rm-admin-token';
const STUDENT_KEY = 'rm-student-token';
/** Fired on window when the API rejects the student token, so the auth provider can sign out. */
export const STUDENT_EXPIRED_EVENT = 'rm-student-expired';

/* ---------- types ---------- */

export type Variant = { key: string; label: string; price: number; total: number; ships: boolean };
export type Product = { slug: string; title: string; exam: string; kind: string; gstRate: number; variants: Variant[] };

export type Customer = { name: string; email: string; phone: string };
export type Address = { line1: string; line2?: string; city: string; state: string; pincode: string };

/**
 * The contract names the fields { slug, variantIndex, name, phone, driveEmail?, address? }; the API before
 * accounts took { slug, variant, customer }. Both are sent so either server version accepts it.
 * The server takes the email from the signed-in account, never from the body.
 */
export type CreateOrderBody = {
  slug: string; variant: string; variantIndex: number; name: string; phone: string; driveEmail?: string;
  customer: { name: string; phone: string; email: string }; address?: Address;
};
export type CreatedOrder = {
  orderId: string;
  number: string;
  razorpay: { keyId: string; orderId: string; amount: number; currency: string };
  summary: { title: string; variant: string; price: number; gst: number; total: number };
};
export type VerifyBody = { orderId: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
export type VerifiedOrder = {
  ok: boolean;
  order: { number: string; title: string; variant: string; total: number; status: string; customer: { name: string; email: string } };
};

/** What the API accepts for free files (mirrors rahulmalkan-api models/FreeFile.js). */
export const FREE_EXAMS = ['CA Final', 'CA Inter', 'CA Foundation', 'CFA', 'All'] as const;
export const FREE_TYPES = ['Text book', 'Compiler', 'Revision', 'Notes'] as const;
export type ApiFreeFile = { id: string; exam: string; type: string; title: string; url: string; size?: number | null };
export const ORDER_STATUS = ['created', 'paid', 'failed'] as const;
export type AdminFreeFile = ApiFreeFile & { order?: number; active?: boolean; key?: string; createdAt?: string };

export const FULFILMENT = ['pending', 'access-given', 'shipped', 'delivered', 'refunded', 'cancelled'] as const;
export type Fulfilment = (typeof FULFILMENT)[number];

export type AdminOrder = {
  id: string;
  number: string;
  createdAt?: string;
  paidAt?: string;
  slug?: string;
  title: string;
  variant: string; // the mode label (server field: variantLabel)
  variantKey?: string;
  ships?: boolean;
  price?: number;
  gst?: number;
  total: number;
  status: string;
  fulfilment: Fulfilment;
  tracking?: string;
  adminNote?: string;
  customer: Customer;
  address?: Address | null;
  razorpayPaymentId?: string;
  driveEmail?: string;
  kind?: string | null;
  user?: string | null;
  access?: Access | null;
  shipment?: Shipment | null;
};
export type OrdersPage = { orders: AdminOrder[]; total: number; page: number; pages: number };
export type Stats = { paidCount: number; paidTotal: number; pendingFulfilment?: number; accessPending?: number; shipOpen?: number };

/* ---------- student accounts ---------- */

export type User = {
  id: string; email: string; name: string; phone: string; driveEmail: string;
  address: Address | null; createdAt?: string;
};
export type ProfilePatch = Partial<Pick<User, 'name' | 'phone' | 'driveEmail'>> & { address?: Address | null };

export type AccessLink = { label: string; url: string };
export type AccessStatus = 'pending' | 'shared' | 'revoked';
export type Access = { status: AccessStatus; links: AccessLink[]; note: string; sharedAt: string | null; validUntil: string | null };

export const SHIP_STATUS = ['pending', 'packed', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'delivery_failed', 'returned', 'cancelled'] as const;
export type ShipStatus = (typeof SHIP_STATUS)[number];
/** The normal path a parcel takes. The other three statuses are exceptions to it. */
export const SHIP_PATH: ShipStatus[] = ['pending', 'packed', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered'];
export const SHIP_LABEL: Record<ShipStatus, string> = {
  pending: 'Order received', packed: 'Packed', dispatched: 'Dispatched', in_transit: 'In transit',
  out_for_delivery: 'Out for delivery', delivered: 'Delivered', delivery_failed: 'Delivery attempt failed',
  returned: 'Returned to us', cancelled: 'Cancelled',
};
export const SHIP_DONE: ShipStatus[] = ['delivered', 'returned', 'cancelled'];
export type ShipEvent = { id: string; status: ShipStatus; note: string; location: string; at: string };
export type Shipment = {
  status: ShipStatus; courier: string; awb: string; trackingUrl: string; expectedBy: string | null; events: ShipEvent[];
};

export type StudentOrder = {
  id: string; number: string; slug: string; kind?: string | null; title: string; variantLabel: string; ships: boolean;
  status: 'created' | 'paid' | 'failed'; total: number; paidAt: string | null; createdAt?: string;
  access: Access | null; shipment: Shipment | null;
};

export type ProductAccess = { slug: string; title?: string; kind?: string; links: AccessLink[]; note: string; validityDays: number; autoShare: boolean };

/* ---------- errors ---------- */

export class ApiError extends Error {
  status: number;
  /** The parsed error body, e.g. { error, attemptsLeft } from /api/auth/verify. */
  data: Record<string, unknown> | null;
  constructor(message: string, status: number, data: Record<string, unknown> | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

const FALLBACK: Record<number, string> = {
  400: 'Please check the details and try again.',
  401: 'Your session has ended. Please sign in again.',
  403: 'You do not have access to this.',
  404: 'We could not find that.',
  413: 'That file is too large.',
  429: 'Too many attempts. Please wait a minute and try again.',
};
const fallbackFor = (status: number) => FALLBACK[status] ?? (status >= 500 ? 'Our server had a problem. Please try again in a moment.' : `Request failed (${status}).`);

/* ---------- admin token ---------- */

export const adminToken = {
  get: () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t: string) => { try { sessionStorage.setItem(TOKEN_KEY, t); } catch { /* private mode */ } },
  clear: () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* private mode */ } },
};

export const studentToken = {
  get: () => { try { return localStorage.getItem(STUDENT_KEY); } catch { return null; } },
  set: (t: string) => { try { localStorage.setItem(STUDENT_KEY, t); } catch { /* private mode */ } },
  clear: () => { try { localStorage.removeItem(STUDENT_KEY); } catch { /* private mode */ } },
};

/* ---------- core ---------- */

/** auth: true = admin token, 'student' = student token, false = no token. */
type Opts = { method?: string; body?: unknown; auth?: boolean | 'student'; signal?: AbortSignal; timeout?: number };

async function request<T>(path: string, { method = 'GET', body, auth = false, signal, timeout = TIMEOUT }: Opts = {}): Promise<T> {
  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, timeout);
  const onOuter = () => ctrl.abort();
  signal?.addEventListener('abort', onOuter, { once: true });

  const headers: Record<string, string> = { Accept: 'application/json' };
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  if (auth) {
    const t = auth === 'student' ? studentToken.get() : adminToken.get();
    if (t) headers.Authorization = `Bearer ${t}`;
  }

  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (e) {
    if (timedOut) throw new ApiError('The server took too long to answer. Please check your connection and try again.', 0);
    if (signal?.aborted) throw e;
    throw new ApiError('Could not reach the server. Please check your connection and try again.', 0);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onOuter);
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) { try { data = JSON.parse(text); } catch { data = null; } }

  if (!res.ok) {
    if (res.status === 401 && auth === 'student') {
      studentToken.clear();
      window.dispatchEvent(new Event(STUDENT_EXPIRED_EVENT));
    } else if (res.status === 401 && auth) adminToken.clear();
    const msg = data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
      ? (data as { error: string }).error : fallbackFor(res.status);
    throw new ApiError(msg, res.status, data && typeof data === 'object' ? (data as Record<string, unknown>) : null);
  }
  return data as T;
}

/** Mongo-style documents may carry _id instead of id. */
function withId<T extends { id?: string; _id?: string }>(x: T): T & { id: string } {
  return { ...x, id: x.id ?? x._id ?? '' };
}

/* ---------- public ---------- */

export const getProducts = (signal?: AbortSignal) => request<{ products: Product[] }>('/api/products', { signal }).then((r) => r.products ?? []);

export async function getProduct(slug: string, signal?: AbortSignal) {
  const list = await getProducts(signal);
  return list.find((p) => p.slug === slug) ?? null;
}

/* ---------- live batches ---------- */

export const BATCH_EXAMS = ['CA Foundation', 'CA Inter', 'CA Final', 'CFA'] as const;
export const BATCH_MODES = [['both', 'Classroom + live online'], ['classroom', 'Classroom only'], ['online', 'Live online only']] as const;
export const BATCH_STATUS = [['enrolling', 'Enrolling'], ['few-seats', 'Few seats left'], ['full', 'Batch full']] as const;
export type BatchMode = (typeof BATCH_MODES)[number][0];
export type BatchStatus = (typeof BATCH_STATUS)[number][0];

export type LiveBatch = {
  id: string; slug: string; title: string; exam: string; subject: string;
  startDate: string; schedule: string; duration: string;
  mode: BatchMode; modeLabel: string;
  fee: number | null; total: number | null; mrp: number | null;
  blurb: string; highlights: string[]; status: BatchStatus; payOnline: boolean;
};
export type AdminLiveBatch = LiveBatch & { visible: boolean; createdAt: string | null; updatedAt: string | null };
export type BatchInput = {
  title: string; exam: string; subject: string; startDate: string; schedule: string; duration: string;
  mode: BatchMode; fee: number | null; mrp: number | null; blurb: string; highlights: string[];
  status: BatchStatus; payOnline: boolean; visible: boolean;
};

export const getLiveBatches = (signal?: AbortSignal) =>
  request<{ batches: LiveBatch[] }>('/api/live-batches', { signal }).then((r) => r.batches ?? []);

export const createOrder = (body: CreateOrderBody) => request<CreatedOrder>('/api/orders', { method: 'POST', body, auth: 'student' });
export const verifyOrder = (body: VerifyBody) => request<VerifiedOrder>('/api/orders/verify', { method: 'POST', body, auth: 'student' });

/* ---------- student ---------- */

export const requestCode = (email: string) =>
  request<{ ok: boolean; email: string }>('/api/auth/request-code', { method: 'POST', body: { email } });

/** Wrong code: ApiError 400 with data.attemptsLeft. Expired: ApiError 410. */
export const verifyCode = (email: string, code: string) =>
  request<{ token: string; user: User & { _id?: string } }>('/api/auth/verify', { method: 'POST', body: { email, code } })
    .then((r) => ({ token: r.token, user: normUser(r.user) }));

const normUser = (u: User & { _id?: string }): User => ({
  ...withId(u), name: u.name ?? '', phone: u.phone ?? '', driveEmail: u.driveEmail ?? '', address: u.address ?? null,
});

export const getMe = (signal?: AbortSignal) => request<{ user: User }>('/api/me', { auth: 'student', signal }).then((r) => normUser(r.user));
export const patchMe = (patch: ProfilePatch) =>
  request<{ user: User }>('/api/me', { method: 'PATCH', body: patch, auth: 'student' }).then((r) => normUser(r.user));

const normAccess = (a?: Access | null): Access | null =>
  a ? { status: a.status ?? 'pending', links: a.links ?? [], note: a.note ?? '', sharedAt: a.sharedAt ?? null, validUntil: a.validUntil ?? null } : null;
const normShipment = (s?: (Shipment & { events?: (ShipEvent & { _id?: string })[] }) | null): Shipment | null =>
  s ? {
    status: s.status ?? 'pending', courier: s.courier ?? '', awb: s.awb ?? '', trackingUrl: s.trackingUrl ?? '', expectedBy: s.expectedBy ?? null,
    events: (s.events ?? []).map((e) => ({ ...withId(e), note: e.note ?? '', location: e.location ?? '' })),
  } : null;

export const myOrders = (signal?: AbortSignal) =>
  request<{ orders: (StudentOrder & { _id?: string })[] }>('/api/me/orders', { auth: 'student', signal })
    .then((r) => (r.orders ?? []).map((o): StudentOrder => ({ ...withId(o), access: normAccess(o.access), shipment: normShipment(o.shipment) })));

export const getFreeFiles = (signal?: AbortSignal) =>
  request<{ files: (ApiFreeFile & { _id?: string })[] }>('/api/free-files', { signal }).then((r) => (r.files ?? []).map(withId));

/* ---------- admin ---------- */

export async function adminLogin(password: string) {
  const r = await request<{ token: string }>('/api/admin/login', { method: 'POST', body: { password } });
  adminToken.set(r.token);
  return r.token;
}
export const adminLogout = () => adminToken.clear();

export const adminBatches = (signal?: AbortSignal) =>
  request<{ batches: AdminLiveBatch[] }>('/api/admin/live-batches', { auth: true, signal }).then((r) => r.batches ?? []);
export const adminCreateBatch = (body: BatchInput) =>
  request<{ batch: AdminLiveBatch }>('/api/admin/live-batches', { method: 'POST', body, auth: true }).then((r) => r.batch);
export const adminPatchBatch = (id: string, patch: Partial<BatchInput>) =>
  request<{ batch: AdminLiveBatch }>(`/api/admin/live-batches/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch, auth: true }).then((r) => r.batch);
export const adminDeleteBatch = (id: string) =>
  request<{ ok?: boolean }>(`/api/admin/live-batches/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });

export const adminFiles = (signal?: AbortSignal) =>
  request<{ files: (AdminFreeFile & { _id?: string })[] }>('/api/admin/free-files', { auth: true, signal }).then((r) => (r.files ?? []).map(withId));

export const adminPatchFile = (id: string, patch: Partial<Pick<AdminFreeFile, 'title' | 'exam' | 'type' | 'order' | 'active'>>) =>
  request<{ file?: AdminFreeFile }>(`/api/admin/free-files/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch, auth: true });

export const adminDeleteFile = (id: string) =>
  request<{ ok?: boolean }>(`/api/admin/free-files/${encodeURIComponent(id)}`, { method: 'DELETE', auth: true });

export const adminReorderFiles = (ids: string[]) =>
  request<{ ok?: boolean }>('/api/admin/free-files/reorder', { method: 'POST', body: { ids }, auth: true });

/**
 * Uploads a PDF with progress. Uses XMLHttpRequest because fetch has no upload progress.
 * No 15 s timeout here: large PDFs on slow links take longer.
 */
export function adminUploadFile(
  input: { file: File; exam: string; type: string; title: string },
  onProgress?: (fraction: number) => void,
): { promise: Promise<AdminFreeFile | null>; abort: () => void } {
  const xhr = new XMLHttpRequest();
  const promise = new Promise<AdminFreeFile | null>((resolve, reject) => {
    const fd = new FormData();
    fd.append('exam', input.exam);
    fd.append('type', input.type);
    fd.append('title', input.title);
    fd.append('file', input.file);
    xhr.open('POST', `${API_URL}/api/admin/free-files`);
    const t = adminToken.get();
    if (t) xhr.setRequestHeader('Authorization', `Bearer ${t}`);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(e.loaded / e.total); };
    xhr.onload = () => {
      let data: { error?: string; file?: AdminFreeFile & { _id?: string } } | null = null;
      try { data = JSON.parse(xhr.responseText); } catch { data = null; }
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(1);
        resolve(data?.file ? withId(data.file) : null);
      } else {
        if (xhr.status === 401) adminToken.clear();
        reject(new ApiError(data?.error || fallbackFor(xhr.status), xhr.status));
      }
    };
    xhr.onerror = () => reject(new ApiError('Upload failed. Please check your connection and try again.', 0));
    xhr.onabort = () => reject(new ApiError('Upload cancelled.', 0));
    xhr.send(fd);
  });
  return { promise, abort: () => xhr.abort() };
}

export type OrderQuery = { status?: string; fulfilment?: string; access?: string; ship?: string; q?: string; page?: number };

type RawAdminOrder = Omit<AdminOrder, 'variant'> & { _id?: string; variant?: string; variantLabel?: string };
function normAdminOrder(o: RawAdminOrder): AdminOrder {
  return { ...withId(o), variant: o.variant ?? o.variantLabel ?? '', access: normAccess(o.access), shipment: normShipment(o.shipment) };
}

export function adminOrders(query: OrderQuery = {}, signal?: AbortSignal) {
  const qs = new URLSearchParams();
  if (query.status) qs.set('status', query.status);
  if (query.fulfilment) qs.set('fulfilment', query.fulfilment);
  if (query.access) qs.set('access', query.access);
  if (query.ship) qs.set('ship', query.ship);
  if (query.q) qs.set('q', query.q);
  if (query.page && query.page > 1) qs.set('page', String(query.page));
  const s = qs.toString();
  return request<{ orders: RawAdminOrder[]; total: number; page: number; pages?: number }>(
    `/api/admin/orders${s ? `?${s}` : ''}`, { auth: true, signal },
  ).then((r): OrdersPage => ({
    orders: (r.orders ?? []).map(normAdminOrder),
    total: r.total ?? 0,
    page: r.page ?? 1,
    pages: r.pages ?? 1,
  }));
}

export const adminPatchOrder = (id: string, patch: { fulfilment?: Fulfilment; tracking?: string; adminNote?: string }) =>
  request<{ order?: AdminOrder }>(`/api/admin/orders/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch, auth: true });

export const adminStats = (signal?: AbortSignal) => request<Stats>('/api/admin/stats', { auth: true, signal });

const orderPath = (id: string) => `/api/admin/orders/${encodeURIComponent(id)}`;
const one = (r: { order: RawAdminOrder }) => normAdminOrder(r.order);

export const adminGetOrder = (id: string, signal?: AbortSignal) => request<{ order: RawAdminOrder }>(orderPath(id), { auth: true, signal }).then(one);

export const adminShareAccess = (id: string, body: { links: AccessLink[]; note: string; validUntil?: string | null; notify: boolean }) =>
  request<{ order: RawAdminOrder }>(`${orderPath(id)}/access`, { method: 'POST', body, auth: true }).then(one);

export const adminRevokeAccess = (id: string, note?: string) =>
  request<{ order: RawAdminOrder }>(`${orderPath(id)}/access/revoke`, { method: 'POST', body: note ? { note } : {}, auth: true }).then(one);

export type ShipmentDetails = { courier?: string; awb?: string; trackingUrl?: string; expectedBy?: string | null };
export const adminUpdateShipment = (id: string, body: ShipmentDetails) =>
  request<{ order: RawAdminOrder }>(`${orderPath(id)}/shipment`, { method: 'POST', body, auth: true }).then(one);

export const adminAddShipEvent = (id: string, body: ShipmentDetails & { status: ShipStatus; note?: string; location?: string; at?: string; notify: boolean }) =>
  request<{ order: RawAdminOrder }>(`${orderPath(id)}/shipment/events`, { method: 'POST', body, auth: true }).then(one);

export const adminDeleteShipEvent = (id: string, eventId: string) =>
  request<{ order: RawAdminOrder }>(`${orderPath(id)}/shipment/events/${encodeURIComponent(eventId)}`, { method: 'DELETE', auth: true }).then(one);

export const adminProductAccess = (signal?: AbortSignal) =>
  request<{ items: ProductAccess[] }>('/api/admin/product-access', { auth: true, signal }).then((r) => (r.items ?? []).map((i) => ({
    ...i, links: i.links ?? [], note: i.note ?? '', validityDays: Number(i.validityDays) || 0, autoShare: !!i.autoShare,
  })));

export const adminPutProductAccess = (slug: string, body: Omit<ProductAccess, 'slug' | 'title' | 'kind'>) =>
  request<{ item: ProductAccess }>(`/api/admin/product-access/${encodeURIComponent(slug)}`, { method: 'PUT', body, auth: true }).then((r) => r.item);

/* ---------- formatting ---------- */

/** 12_400_000 bytes -> "12.4 MB". */
export function fileSize(bytes?: number | null) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
