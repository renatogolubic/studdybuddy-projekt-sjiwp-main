import { createSignal, createResource, Show } from "solid-js";
import { authService, isAuthenticated } from "../services/auth";
import { getUserProfile, updateUserProfile } from "../services/db";
import { addToast } from "../components/Toast";

const fetchProfile = async () => {
  if (!isAuthenticated()) return null;
  const user = authService.getCurrentUser();
  if (!user) return null;
  return await getUserProfile(user.uid);
};

export default function UserProfile() {
  const [profile, { mutate }] = createResource(fetchProfile);
  const [editing, setEditing] = createSignal(false);
  const [displayName, setDisplayName] = createSignal("");
  const [subjects, setSubjects] = createSignal("");

  const startEdit = () => { setDisplayName(profile()?.displayName || ""); setSubjects(profile()?.favoriteSubjects?.join(", ") || ""); setEditing(true); };

  const saveProfile = async () => {
    const subjectList = subjects().split(",").map(s => s.trim()).filter(Boolean);
    const name = displayName().trim() || profile().displayName;
    try {
      await updateUserProfile(authService.getCurrentUser().uid, { displayName: name, favoriteSubjects: subjectList });
      mutate(prev => ({ ...prev, displayName: name, favoriteSubjects: subjectList }));
      setEditing(false);
      addToast("Profil ažuriran", "success");
    } catch { addToast("Greška pri spremanju", "error"); }
  };

  const initials = (name) => name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";

  return (
    <div class="page-md" style="padding-top:2.5rem;">
      <h1 style="font-family:var(--font-display); font-size:1.625rem; font-weight:700; margin:0 0 2rem; color:var(--text);">Moj profil</h1>

      <Show when={profile.loading}>
        <div style="display:flex;justify-content:center;padding:4rem;"><div class="spinner"></div></div>
      </Show>

      <Show when={!profile.loading && profile()}>
        <div style="display:grid; grid-template-columns:minmax(0,1fr) minmax(0,2fr); gap:1rem;">

          <div class="card-sb" style="padding:1.75rem; text-align:center; align-self:start;">
            <div style={`width:76px;height:76px;border-radius:50%;background:var(--teal-dim);border:2px solid var(--teal);color:var(--teal);font-family:var(--font-display);font-size:1.75rem;font-weight:700;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;`}>
              {initials(profile().displayName)}
            </div>
            <p style="font-family:var(--font-display); font-size:1.0625rem; font-weight:600; margin:0 0 0.25rem; color:var(--text);">{profile().displayName}</p>
            <p style="font-size:0.8rem; color:var(--text3); margin:0 0 0.875rem;">{profile().email}</p>
            <span class="badge-sb badge-subject">{profile().role === "admin" ? "Administrator" : "Korisnik"}</span>
            <div class="divider-sb"></div>
            <Show when={!editing()}>
              <button class="btn-outline" style="width:100%; justify-content:center;" onClick={startEdit}>Uredi profil</button>
            </Show>
          </div>

          <div class="card-sb" style="padding:1.75rem;">
            <h2 style="font-size:0.875rem; font-weight:500; color:var(--text2); margin:0 0 1.5rem; letter-spacing:0.04em; text-transform:uppercase;">Podaci o korisniku</h2>
            <Show when={!editing()}>
              <div style="display:flex; flex-direction:column; gap:1.125rem;">
                <div>
                  <p style="font-size:0.75rem; color:var(--text3); margin:0 0 0.25rem; text-transform:uppercase; letter-spacing:0.04em;">Prikazno ime</p>
                  <p style="margin:0; color:var(--text); font-weight:500;">{profile().displayName}</p>
                </div>
                <div>
                  <p style="font-size:0.75rem; color:var(--text3); margin:0 0 0.25rem; text-transform:uppercase; letter-spacing:0.04em;">E-mail</p>
                  <p style="margin:0; color:var(--text);">{profile().email}</p>
                </div>
                <div>
                  <p style="font-size:0.75rem; color:var(--text3); margin:0 0 0.5rem; text-transform:uppercase; letter-spacing:0.04em;">E-mail potvrđen</p>
                  <span class="badge-sb" style={authService.isEmailVerified() ? "background:var(--teal-dim);color:var(--teal);" : "background:rgba(240,160,80,0.12);color:var(--warning);"}>
                    {authService.isEmailVerified() ? "Potvrđen" : "Nije potvrđen"}
                  </span>
                </div>
                <div>
                  <p style="font-size:0.75rem; color:var(--text3); margin:0 0 0.5rem; text-transform:uppercase; letter-spacing:0.04em;">Omiljeni predmeti</p>
                  <Show when={profile().favoriteSubjects?.length > 0} fallback={<p style="color:var(--text3);margin:0;font-size:0.875rem;">Nije odabrano</p>}>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;">
                      {profile().favoriteSubjects.map(s => <span class="badge-sb badge-subject">{s}</span>)}
                    </div>
                  </Show>
                </div>
                <div>
                  <p style="font-size:0.75rem; color:var(--text3); margin:0 0 0.25rem; text-transform:uppercase; letter-spacing:0.04em;">Račun kreiran</p>
                  <p style="margin:0; color:var(--text2); font-size:0.875rem;">{new Date(profile().createdAt).toLocaleDateString("hr-HR", { year:"numeric", month:"long", day:"numeric" })}</p>
                </div>
              </div>
            </Show>
            <Show when={editing()}>
              <div class="form-group">
                <label class="form-label">Prikazno ime</label>
                <input type="text" class="form-input" value={displayName()} onInput={e => setDisplayName(e.target.value)} />
              </div>
              <div class="form-group">
                <label class="form-label">Omiljeni predmeti</label>
                <input type="text" class="form-input" placeholder="Matematika, Fizika, Engleski" value={subjects()} onInput={e => setSubjects(e.target.value)} />
                <p style="font-size:0.775rem;color:var(--text3);margin:0.25rem 0 0;">Odvojite zarezom</p>
              </div>
              <div style="display:flex; gap:0.75rem; margin-top:1.25rem;">
                <button class="btn-primary" onClick={saveProfile}>Spremi promjene</button>
                <button class="btn-ghost" onClick={() => setEditing(false)}>Odustani</button>
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
}
