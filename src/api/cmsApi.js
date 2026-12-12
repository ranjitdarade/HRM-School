async function request(url, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? options.headers || {}
    : {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      };

  const response = await fetch(url, {
    credentials: 'include',
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const cmsApi = {
  // Public
  getPublicSite: () => request('/api/public/site'),
  submitLead: (payload) =>
    request('/api/public/leads', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Auth
  login: (identifier, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  // Overview & Preview
  getOverview: () => request('/api/admin/overview'),
  getPreviewSite: () => request('/api/admin/preview'),
  publishAll: () => request('/api/admin/publish-all', { method: 'POST' }),
  discardAllDrafts: () =>
    request('/api/admin/discard-drafts', { method: 'POST' }),

  // Settings & SEO
  getSettings: () => request('/api/admin/settings'),
  saveSettings: (payload, publish = false) =>
    request(`/api/admin/settings?publish=${publish}`, {
      method: 'PUT',
      body: JSON.stringify({ ...payload, publish }),
    }),

  // Sections
  getSections: () => request('/api/admin/sections'),
  createSection: (payload) =>
    request('/api/admin/sections', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateSection: (id, payload) =>
    request(`/api/admin/sections/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderSections: (orderedIds) =>
    request('/api/admin/sections/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  publishSection: (id) =>
    request(`/api/admin/sections/${encodeURIComponent(id)}/publish`, {
      method: 'POST',
    }),
  discardSectionDraft: (id) =>
    request(`/api/admin/sections/${encodeURIComponent(id)}/discard`, {
      method: 'POST',
    }),
  deleteSection: (id, permanent = false) =>
    request(
      `/api/admin/sections/${encodeURIComponent(id)}?permanent=${permanent}`,
      { method: 'DELETE' }
    ),
  restoreSection: (id) =>
    request(`/api/admin/sections/${encodeURIComponent(id)}/restore`, {
      method: 'POST',
    }),

  // Trainers
  getTrainers: () => request('/api/admin/trainers'),
  createTrainer: (payload) =>
    request('/api/admin/trainers', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTrainer: (id, payload) =>
    request(`/api/admin/trainers/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderTrainers: (orderedIds) =>
    request('/api/admin/trainers/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  deleteTrainer: (id) =>
    request(`/api/admin/trainers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Testimonials
  getTestimonials: () => request('/api/admin/testimonials'),
  createTestimonial: (payload) =>
    request('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateTestimonial: (id, payload) =>
    request(`/api/admin/testimonials/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderTestimonials: (orderedIds) =>
    request('/api/admin/testimonials/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  deleteTestimonial: (id) =>
    request(`/api/admin/testimonials/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Learning Schedule
  getSchedule: () => request('/api/admin/schedule'),
  createScheduleRow: (payload) =>
    request('/api/admin/schedule', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateScheduleRow: (id, payload) =>
    request(`/api/admin/schedule/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderSchedule: (orderedIds) =>
    request('/api/admin/schedule/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  deleteScheduleRow: (id) =>
    request(`/api/admin/schedule/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // FAQs
  getFaqs: () => request('/api/admin/faqs'),
  createFaq: (payload) =>
    request('/api/admin/faqs', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateFaq: (id, payload) =>
    request(`/api/admin/faqs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderFaqs: (orderedIds) =>
    request('/api/admin/faqs/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  deleteFaq: (id) =>
    request(`/api/admin/faqs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Student Community Items
  getCommunityItems: () => request('/api/admin/community'),
  createCommunityItem: (payload) =>
    request('/api/admin/community', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateCommunityItem: (id, payload) =>
    request(`/api/admin/community/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  reorderCommunityItems: (orderedIds) =>
    request('/api/admin/community/reorder', {
      method: 'PUT',
      body: JSON.stringify({ orderedIds }),
    }),
  deleteCommunityItem: (id) =>
    request(`/api/admin/community/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Media Library
  getMedia: (search = '') =>
    request(`/api/admin/media?search=${encodeURIComponent(search)}`),
  uploadMedia: (file, altText = '') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('altText', altText);
    return request('/api/admin/media/upload', {
      method: 'POST',
      body: formData,
    });
  },
  replaceMedia: (id, file, altText = '') => {
    const formData = new FormData();
    if (file) formData.append('file', file);
    formData.append('altText', altText);
    return request(`/api/admin/media/${encodeURIComponent(id)}/replace`, {
      method: 'PUT',
      body: formData,
    });
  },
  deleteMedia: (id) =>
    request(`/api/admin/media/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Leads Management
  getLeads: (search = '', education = '') =>
    request(
      `/api/admin/leads?search=${encodeURIComponent(search)}&education=${encodeURIComponent(education)}`
    ),
  getLeadsExportUrl: (search = '', education = '') =>
    `/api/admin/leads/export?search=${encodeURIComponent(search)}&education=${encodeURIComponent(education)}`,
  deleteLead: (id) =>
    request(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
