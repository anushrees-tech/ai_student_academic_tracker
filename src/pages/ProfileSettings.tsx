import { useState } from 'react';
import { User, Mail, Hash, Building2, Calendar, Bell, Shield, Palette, LogOut, CheckCircle2, Sun, Moon, Monitor } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/lib/auth';
import { useTheme } from '@/lib/theme';

export function ProfileSettings() {
  const { profile, updateProfile, signOut, user } = useAuth();
  const { mode, setMode, isDark } = useTheme();
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    roll_no: profile?.roll_no || '',
    university: profile?.university || '',
    current_semester: profile?.current_semester || 1,
    academic_year: profile?.academic_year || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState({
    assignmentReminders: true,
    examAlerts: true,
    quizRecommendations: false,
    evaluationReady: true,
  });
  const [activeSection, setActiveSection] = useState('profile');

  const sections = [
    { key: 'profile', label: 'Profile Information', icon: User },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'security', label: 'Security', icon: Shield },
    { key: 'appearance', label: 'Appearance', icon: Palette },
  ];

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSaved(false);
    const { error: err } = await updateProfile({
      full_name: form.full_name,
      roll_no: form.roll_no,
      university: form.university,
      current_semester: form.current_semester,
      academic_year: form.academic_year,
    });
    setSaving(false);
    if (err) { setError(err); return; }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const displayName = profile?.full_name || 'Student';
  const initials = displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-extrabold text-ink-800">Profile & Settings</h2>
        <p className="text-sm text-ink-400">Manage your account, preferences, and configuration</p>
      </div>

      {/* Profile card */}
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white text-2xl font-extrabold shadow-glow">
            {initials}
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-ink-800">{displayName}</h3>
            <p className="text-sm text-ink-400">{profile?.email || user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="brand">Semester {form.current_semester}</Badge>
              {form.university && <Badge variant="neutral">{form.university}</Badge>}
            </div>
          </div>
        </div>
      </Card>

      {/* Section tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {sections.map(s => {
          const Icon = s.icon;
          return (
            <button key={s.key} onClick={() => setActiveSection(s.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeSection === s.key ? 'bg-brand-600 text-white' : 'bg-white text-ink-600 border border-ink-200 hover:bg-ink-50'
              }`}>
              <Icon className="w-4 h-4" />
              {s.label}
            </button>
          );
        })}
      </div>

      {activeSection === 'profile' && (
        <Card>
          <CardHeader title="Profile Information" subtitle="Update your personal and academic details" icon={<User className="w-4 h-4" />} />
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} className="input-base pl-10" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Email (read-only)</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <input value={profile?.email || user?.email || ''} disabled className="input-base pl-10 opacity-60" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Roll Number</label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <input value={form.roll_no} onChange={e => setForm({ ...form, roll_no: e.target.value })} className="input-base pl-10" placeholder="e.g. BCA2021034" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">University / College</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <input value={form.university} onChange={e => setForm({ ...form, university: e.target.value })} className="input-base pl-10" placeholder="e.g. St. Xavier's College" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Current Semester</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
                  <select value={form.current_semester} onChange={e => setForm({ ...form, current_semester: Number(e.target.value) })} className="input-base pl-10">
                    {[1,2,3,4,5,6].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Academic Year</label>
                <input value={form.academic_year} onChange={e => setForm({ ...form, academic_year: e.target.value })} className="input-base" placeholder="e.g. 2025-2026" />
              </div>
            </div>
            {error && <div className="mt-4 px-4 py-3 rounded-xl bg-danger-50 text-danger-700 text-sm">{error}</div>}
            {saved && <div className="mt-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-accent-50 text-accent-700 text-sm"><CheckCircle2 className="w-4 h-4" /> Profile updated successfully!</div>}
            <div className="flex justify-end mt-4">
              <Button size="sm" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {activeSection === 'notifications' && (
        <Card>
          <CardHeader title="Notification Preferences" subtitle="Choose what alerts you want to receive" icon={<Bell className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-3">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-3 rounded-xl border border-ink-100">
                  <div>
                    <p className="text-sm font-semibold text-ink-700">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </p>
                    <p className="text-xs text-ink-400">
                      {key === 'assignmentReminders' && 'Get notified about upcoming and overdue assignments'}
                      {key === 'examAlerts' && 'Receive alerts about scheduled examinations'}
                      {key === 'quizRecommendations' && 'Get AI-powered quiz recommendations for weak topics'}
                      {key === 'evaluationReady' && 'Be notified when an evaluation report is ready'}
                    </p>
                  </div>
                  <button onClick={() => setNotifications({ ...notifications, [key]: !value })}
                    className={`w-11 h-6 rounded-full transition ${value ? 'bg-brand-600' : 'bg-ink-200'} relative shrink-0`}>
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition ${value ? 'left-5' : 'left-0.5'}`} />
                  </button>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {activeSection === 'security' && (
        <Card>
          <CardHeader title="Security" subtitle="Manage your account security" icon={<Shield className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 rounded-xl border border-ink-100">
                <div>
                  <p className="text-sm font-semibold text-ink-700">Sign Out</p>
                  <p className="text-xs text-ink-400">Sign out from your account</p>
                </div>
                <Button variant="danger" size="sm" icon={<LogOut className="w-4 h-4" />} onClick={signOut}>Sign Out</Button>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {activeSection === 'appearance' && (
        <Card>
          <CardHeader title="Appearance" subtitle="Customize how the app looks" icon={<Palette className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-semibold text-ink-700 dark:text-ink-200 mb-2">Theme</p>
                <div className="grid grid-cols-3 gap-3">
                  {([
                    { key: 'light', label: 'Light', icon: Sun, preview: 'bg-white border border-ink-200 dark:border-ink-700' },
                    { key: 'dark', label: 'Dark', icon: Moon, preview: 'bg-ink-900' },
                    { key: 'system', label: 'System', icon: Monitor, preview: 'bg-gradient-to-r from-white to-ink-900' },
                  ] as const).map(t => {
                    const Icon = t.icon;
                    const active = mode === t.key;
                    return (
                      <button
                        key={t.key}
                        onClick={() => setMode(t.key)}
                        className={`p-4 rounded-xl border-2 text-center cursor-pointer transition ${
                          active ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/15' : 'border-ink-200 dark:border-ink-700 hover:border-ink-300 dark:hover:border-ink-600'
                        }`}
                      >
                        <div className={`w-full h-8 rounded-lg mb-2 ${t.preview}`} />
                        <div className="flex items-center justify-center gap-1.5">
                          <Icon className="w-3.5 h-3.5" />
                          <span className="text-xs font-semibold text-ink-600 dark:text-ink-300">{t.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-ink-400 dark:text-ink-500 mt-2">
                  Currently using <span className="font-semibold">{isDark ? 'Dark' : 'Light'}</span> mode{mode === 'system' && ' (following your system preference)'}.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
