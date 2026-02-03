import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider, useTranslation } from 'react-i18next';
import i18n from './i18n';
import '../css/app.css';
import { apiFetch, getAuthToken, setAuthToken } from './lib/api';
import { Button } from './components/ui/button';
import { Input, Textarea } from './components/ui/input';
import { Select } from './components/ui/select';
import { Modal } from './components/ui/modal';

const templateDefinitions = {
  contact: {
    title: 'Contact Form',
    description: 'Collect visitor contact information',
    fields: [
      { label: 'Full Name', type: 'text', required: true },
      { label: 'Email', type: 'email', required: true },
      { label: 'Subject', type: 'text', required: true },
      { label: 'Message', type: 'textarea', required: true },
    ],
  },
  feedback: {
    title: 'Feedback Form',
    description: 'Collect detailed feedback and suggestions',
    fields: [
      { label: 'Your Name', type: 'text', required: true },
      { label: 'Email', type: 'email', required: true },
      { label: 'Rating', type: 'radio', required: true },
      { label: 'Feedback', type: 'textarea', required: true },
    ],
  },
  application: {
    title: 'Job Application',
    description: 'Accept job applications online',
    fields: [
      { label: 'Full Name', type: 'text', required: true },
      { label: 'Email', type: 'email', required: true },
      { label: 'Phone Number', type: 'text', required: true },
      { label: 'Resume/CV', type: 'file', required: true },
      { label: 'Cover Letter', type: 'textarea', required: false },
    ],
  },
};

const fieldTypes = [
  'text',
  'email',
  'password',
  'number',
  'textarea',
  'select',
  'radio',
  'checkbox',
  'date',
  'time',
  'file',
  'hidden',
];

function AuthScreen({ onAuthenticated }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        email: form.email,
        password: form.password,
      };

      if (mode === 'register') {
        payload.name = form.name || 'User';
      }

      const response = await apiFetch(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setAuthToken(response.token);
      onAuthenticated(response.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold text-slate-900">Form Builder</h1>
          <p className="text-sm text-slate-500">Mini form builder dashboard</p>
        </div>
        <div className="mb-6 flex gap-2 rounded-lg bg-slate-100 p-1">
          <button
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium ${
              mode === 'login' ? 'bg-white shadow' : 'text-slate-500'
            }`}
            onClick={() => setMode('login')}
            type="button"
          >
            {t('login')}
          </button>
          <button
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium ${
              mode === 'register' ? 'bg-white shadow' : 'text-slate-500'
            }`}
            onClick={() => setMode('register')}
            type="button"
          >
            {t('register')}
          </button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Name</label>
              <Input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Jane Doe"
              />
            </div>
          )}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <Input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@example.com"
              required
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
            <Input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="••••••••"
              required
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? t('login') : t('register')}
          </Button>
        </form>
      </div>
    </div>
  );
}

function App() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState('forms');
  const [forms, setForms] = useState([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [formError, setFormError] = useState('');
  const [formNotice, setFormNotice] = useState('');
  const [settingsNotice, setSettingsNotice] = useState('');
  const [createError, setCreateError] = useState('');
  const [createStatus, setCreateStatus] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [templateLoading, setTemplateLoading] = useState({});
  const [saveFormLoading, setSaveFormLoading] = useState(false);
  const [deleteFormLoading, setDeleteFormLoading] = useState({});
  const [saveFieldLoading, setSaveFieldLoading] = useState(false);
  const [deleteFieldLoading, setDeleteFieldLoading] = useState({});
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newForm, setNewForm] = useState({ title: '', description: '' });
  const [editorForm, setEditorForm] = useState(null);
  const [fieldModal, setFieldModal] = useState({ open: false, field: null });
  const [stats, setStats] = useState({ totalForms: 0, totalResponses: 0 });
  const [settings, setSettings] = useState(() => {
    const stored = JSON.parse(localStorage.getItem('formBuilderSettings') || '{}');
    const locale = localStorage.getItem('locale') || stored.locale || 'en';
    return {
      defaultStatus: stored.defaultStatus || 'draft',
      itemsPerPage: stored.itemsPerPage || 15,
      locale,
    };
  });
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const isAuthenticated = Boolean(getAuthToken());

  const loadUser = async () => {
    if (!getAuthToken()) return;
    try {
      const response = await apiFetch('/auth/me');
      setUser(response.user);
    } catch {
      setAuthToken(null);
      setUser(null);
    }
  };

  const loadForms = async () => {
    setLoadingForms(true);
    setFormError('');
    try {
      const response = await apiFetch('/forms');
      const data = response.data || response;
      setForms(data);
      setStats((prev) => ({ ...prev, totalForms: data.length }));
    } catch (err) {
      setFormError(err.message);
    } finally {
      setLoadingForms(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await apiFetch('/forms');
      const data = response.data || response;
      const totalResponses = data.reduce((sum, form) => sum + (form.responses_count || 0), 0);
      setStats({ totalForms: data.length, totalResponses });
    } catch {
      setStats({ totalForms: 0, totalResponses: 0 });
    }
  };

  useEffect(() => {
    loadUser();
    i18n.changeLanguage(settings.locale);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadForms();
      loadStats();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const handleClick = (event) => {
      const menu = document.querySelector('.user-menu-dropdown');
      const button = menu?.previousElementSibling;
      if (menu && button && !menu.contains(event.target) && !button.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleLogout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
    }
    setAuthToken(null);
    setUser(null);
  };

  const handleCreateForm = async () => {
    setCreateError('');
    setCreateStatus('Saving...');
    setFormNotice('');
    setCreateLoading(true);
    try {
      const payload = {
        title: newForm.title.trim(),
        description: newForm.description.trim(),
        status: settings.defaultStatus,
      };
      if (!payload.title) {
        setCreateError('Title is required.');
        setCreateStatus('');
        setCreateLoading(false);
        return;
      }
      const created = await apiFetch('/forms', { method: 'POST', body: JSON.stringify(payload) });
      if (created?.id) {
        setForms((prev) => [
          {
            ...created,
            fields: created.fields || [],
            responses_count: created.responses_count || 0,
          },
          ...prev,
        ]);
      }
      setNewForm({ title: '', description: '' });
      setCreateStatus('Form created successfully.');
      setFormNotice('Form created successfully.');
      setIsCreateOpen(false);
      await loadForms();
      setTimeout(() => setFormNotice(''), 2000);
    } catch (err) {
      setFormError(err.message);
      setCreateError(err.message);
      setCreateStatus('');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleTemplate = async (key) => {
    const template = templateDefinitions[key];
    if (!template) return;

    setTemplateLoading((prev) => ({ ...prev, [key]: true }));

    const form = await apiFetch('/forms', {
      method: 'POST',
      body: JSON.stringify({ title: template.title, description: template.description, status: 'draft' }),
    });

    for (const field of template.fields) {
      const name = field.label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
      await apiFetch(`/forms/${form.id}/fields`, {
        method: 'POST',
        body: JSON.stringify({
          name: `${name}_${Date.now()}`,
          label: field.label,
          type: field.type,
          required: field.required,
          placeholder: '',
        }),
      });
    }

    loadForms();
    setActiveSection('forms');
    setTemplateLoading((prev) => ({ ...prev, [key]: false }));
  };

  const handleOpenEditor = async (formId) => {
    const form = await apiFetch(`/forms/${formId}`);
    setEditorForm(form);
  };

  const handleSaveForm = async () => {
    if (!editorForm) return;
    setSaveFormLoading(true);
    await apiFetch(`/forms/${editorForm.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: editorForm.title,
        description: editorForm.description,
        status: editorForm.status,
      }),
    });
    loadForms();
    setSaveFormLoading(false);
  };

  const handleDeleteForm = async (formId) => {
    if (!confirm('Delete this form?')) return;
    setDeleteFormLoading((prev) => ({ ...prev, [formId]: true }));
    await apiFetch(`/forms/${formId}`, { method: 'DELETE' });
    setEditorForm(null);
    loadForms();
    setDeleteFormLoading((prev) => ({ ...prev, [formId]: false }));
  };

  const handleFieldSave = async () => {
    const { field } = fieldModal;
    if (!editorForm || !field) return;

    setSaveFieldLoading(true);

    const payload = {
      label: field.label,
      type: field.type,
      required: field.required,
      placeholder: field.placeholder,
      description: field.description || '',
    };

    if (field.id) {
      await apiFetch(`/forms/${editorForm.id}/fields/${field.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      const name = field.label.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
      await apiFetch(`/forms/${editorForm.id}/fields`, {
        method: 'POST',
        body: JSON.stringify({ ...payload, name: `${name}_${Date.now()}` }),
      });
    }

    const updated = await apiFetch(`/forms/${editorForm.id}`);
    setEditorForm(updated);
    setFieldModal({ open: false, field: null });
    setSaveFieldLoading(false);
  };

  const handleFieldDelete = async (fieldId) => {
    if (!editorForm) return;
    setDeleteFieldLoading((prev) => ({ ...prev, [fieldId]: true }));
    await apiFetch(`/forms/${editorForm.id}/fields/${fieldId}`, { method: 'DELETE' });
    const updated = await apiFetch(`/forms/${editorForm.id}`);
    setEditorForm(updated);
    setDeleteFieldLoading((prev) => ({ ...prev, [fieldId]: false }));
  };

  const changeLocale = (locale) => {
    i18n.changeLanguage(locale);
    localStorage.setItem('locale', locale);
    setSettings((prev) => ({ ...prev, locale }));
  };

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticated={setUser} />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="sidebar w-64 text-white">
        <div className="border-b border-blue-800 p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
              <span className="text-lg font-bold text-blue-600">📋</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">Form Builder</h1>
            </div>
          </div>
        </div>
        <nav className="py-4">
          <div className={`sidebar-item ${activeSection === 'forms' ? 'active' : ''}`} onClick={() => setActiveSection('forms')}>
            📝 {t('myForms')}
          </div>
          <div className={`sidebar-item ${activeSection === 'monitor' ? 'active' : ''}`} onClick={() => setActiveSection('monitor')}>
            📊 {t('monitor')}
          </div>
          <div className={`sidebar-item ${activeSection === 'templates' ? 'active' : ''}`} onClick={() => setActiveSection('templates')}>
            🎨 {t('templates')}
          </div>
          <div className={`sidebar-item ${activeSection === 'settings' ? 'active' : ''}`} onClick={() => setActiveSection('settings')}>
            ⚙️ {t('settings')}
          </div>
        </nav>
      </aside>

      <main className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-4">
          <h1 className="text-xl font-semibold text-slate-900">{t('mySite')}</h1>
          <div className="relative">
            <button
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-100"
              onClick={() => setIsUserMenuOpen((prev) => !prev)}
              aria-haspopup="true"
              aria-expanded={isUserMenuOpen}
            >
              👤
            </button>
            {isUserMenuOpen && (
              <div className="user-menu-dropdown">
                <button type="button" onClick={handleLogout} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100">
                  {t('logout')}
                </button>
              </div>
            )}
          </div>
        </header>

        <section className="flex-1 overflow-y-auto px-8 py-6">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <h2 className="text-2xl font-bold text-slate-900">
              {activeSection === 'forms' && t('myForms')}
              {activeSection === 'monitor' && t('monitor')}
              {activeSection === 'templates' && t('templates')}
              {activeSection === 'settings' && t('settings')}
            </h2>
            {activeSection === 'forms' && (
              <div className="flex gap-3">
                <Button onClick={() => setIsCreateOpen(true)}>{t('newForm')}</Button>
              </div>
            )}
          </div>

          {formNotice && <p className="mb-4 text-sm text-emerald-600">{formNotice}</p>}
          {formError && <p className="mb-4 text-sm text-red-500">{formError}</p>}

          {activeSection === 'forms' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {loadingForms ? (
                <div className="card p-6 text-center text-slate-500">Loading forms...</div>
              ) : forms.length === 0 ? (
                <div className="card p-8 text-center text-slate-500">No forms yet. Create one to get started.</div>
              ) : (
                forms.map((form) => (
                  <div key={form.id} className="card p-6">
                    <h3 className="text-lg font-semibold text-slate-900">{form.title}</h3>
                    <p className="mt-2 text-sm text-slate-600">{form.description || 'No description'}</p>
                    <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
                      <span>📋 {form.fields?.length || 0} fields</span>
                      <span>💬 {form.responses_count || 0} responses</span>
                      <span className="ml-auto rounded bg-slate-100 px-2 py-1 text-slate-600">{form.status}</span>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button variant="primary" className="flex-1" onClick={() => handleOpenEditor(form.id)}>Edit</Button>
                      <Button
                        variant="secondary"
                        className="flex-1"
                        onClick={() => handleDeleteForm(form.id)}
                        disabled={Boolean(deleteFormLoading[form.id])}
                      >
                        {deleteFormLoading[form.id] ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeSection === 'monitor' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="card p-6">
                <p className="text-sm text-slate-500">Total Forms</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalForms}</p>
              </div>
              <div className="card p-6">
                <p className="text-sm text-slate-500">Total Responses</p>
                <p className="text-3xl font-bold text-emerald-600">{stats.totalResponses}</p>
              </div>
            </div>
          )}

          {activeSection === 'templates' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {Object.entries(templateDefinitions).map(([key, template]) => (
                <div key={key} className="card p-6">
                  <h3 className="text-lg font-semibold text-slate-900">{template.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{template.description}</p>
                  <Button
                    className="mt-4 w-full"
                    onClick={() => handleTemplate(key)}
                    disabled={Boolean(templateLoading[key])}
                  >
                    {templateLoading[key] ? 'Loading...' : 'Use Template'}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="card max-w-xl p-6">
              <h3 className="text-lg font-semibold text-slate-900">General Settings</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Default Form Status</label>
                  <Select
                    value={settings.defaultStatus}
                    onChange={(event) => setSettings((prev) => ({ ...prev, defaultStatus: event.target.value }))}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">Items Per Page</label>
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={settings.itemsPerPage}
                    onChange={(event) => setSettings((prev) => ({ ...prev, itemsPerPage: Number(event.target.value) }))}
                  />
                </div>
                <Button
                  onClick={() => {
                    localStorage.setItem('formBuilderSettings', JSON.stringify(settings));
                    localStorage.setItem('locale', settings.locale);
                    setSettingsNotice('Settings saved successfully.');
                    setTimeout(() => setSettingsNotice(''), 2000);
                  }}
                >
                  Save Settings
                </Button>
                {settingsNotice && <p className="text-sm text-emerald-600">{settingsNotice}</p>}
              </div>
            </div>
          )}
        </section>

        <footer className="border-t border-slate-200 bg-white px-8 py-3 text-sm text-slate-500">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <span>© 2026 Form Builder</span>
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-slate-600">Language</label>
              <Select value={settings.locale} onChange={(event) => changeLocale(event.target.value)} className="w-40">
                <option value="en">English</option>
                <option value="de">Deutsch</option>
              </Select>
            </div>
          </div>
        </footer>
      </main>

      <Modal title="Create New Form" isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Form Title</label>
            <Input value={newForm.title} onChange={(event) => setNewForm({ ...newForm, title: event.target.value })} />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
            <Textarea
              rows={3}
              value={newForm.description}
              onChange={(event) => setNewForm({ ...newForm, description: event.target.value })}
            />
          </div>
          {createError && <p className="text-sm text-red-500">{createError}</p>}
          {createStatus && <p className="text-sm text-slate-500">{createStatus}</p>}
          <div className="flex gap-3">
            <Button onClick={handleCreateForm} disabled={createLoading}>
              {createLoading ? 'Saving...' : 'Save'}
            </Button>
            <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>

      <Modal
        title={editorForm ? `Edit Form: ${editorForm.title}` : 'Edit Form'}
        isOpen={Boolean(editorForm)}
        onClose={() => setEditorForm(null)}
        width="max-w-3xl"
      >
        {editorForm && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Title</label>
                <Input
                  value={editorForm.title}
                  onChange={(event) => setEditorForm({ ...editorForm, title: event.target.value })}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Status</label>
                <Select
                  value={editorForm.status}
                  onChange={(event) => setEditorForm({ ...editorForm, status: event.target.value })}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </Select>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Description</label>
              <Textarea
                rows={3}
                value={editorForm.description || ''}
                onChange={(event) => setEditorForm({ ...editorForm, description: event.target.value })}
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <h4 className="text-md font-semibold text-slate-900">Form Fields</h4>
                <Button variant="secondary" onClick={() => setFieldModal({ open: true, field: { label: '', type: 'text', required: false, placeholder: '' } })}>
                  + Add Field
                </Button>
              </div>
              <div className="mt-4 space-y-3">
                {(editorForm.fields || []).map((field) => (
                  <div key={field.id} className="rounded-lg border border-slate-200 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-slate-900">{field.label}</p>
                        <p className="text-sm text-slate-500">{field.type} • {field.required ? 'Required' : 'Optional'}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setFieldModal({ open: true, field })}>Edit</Button>
                        <Button
                          variant="danger"
                          onClick={() => handleFieldDelete(field.id)}
                          disabled={Boolean(deleteFieldLoading[field.id])}
                        >
                          {deleteFieldLoading[field.id] ? 'Deleting...' : 'Delete'}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <Button onClick={handleSaveForm} disabled={saveFormLoading}>
                {saveFormLoading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button variant="secondary" onClick={() => setEditorForm(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title={fieldModal.field?.id ? 'Edit Field' : 'Add Field'}
        isOpen={fieldModal.open}
        onClose={() => setFieldModal({ open: false, field: null })}
      >
        {fieldModal.field && (
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Label</label>
              <Input
                value={fieldModal.field.label}
                onChange={(event) => setFieldModal({
                  open: true,
                  field: { ...fieldModal.field, label: event.target.value },
                })}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Type</label>
              <Select
                value={fieldModal.field.type}
                onChange={(event) => setFieldModal({
                  open: true,
                  field: { ...fieldModal.field, type: event.target.value },
                })}
              >
                {fieldTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Placeholder</label>
              <Input
                value={fieldModal.field.placeholder || ''}
                onChange={(event) => setFieldModal({
                  open: true,
                  field: { ...fieldModal.field, placeholder: event.target.value },
                })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={Boolean(fieldModal.field.required)}
                onChange={(event) => setFieldModal({
                  open: true,
                  field: { ...fieldModal.field, required: event.target.checked },
                })}
              />
              Required field
            </label>
            <div className="flex gap-3">
              <Button onClick={handleFieldSave} disabled={saveFieldLoading}>
                {saveFieldLoading ? 'Saving...' : 'Save Field'}
              </Button>
              <Button variant="secondary" onClick={() => setFieldModal({ open: false, field: null })}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

const container = document.getElementById('app');
if (container) {
  createRoot(container).render(
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  );
}
