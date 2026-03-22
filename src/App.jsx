import { Router, Route, Navigate } from "@solidjs/router";
import { isAuthenticated, authLoading, isAdmin } from "./services/auth.js";
import { Show } from "solid-js";
import Toast from "./components/Toast.jsx";
import Home          from "./pages/Home.jsx";
import SignIn        from "./pages/SignIn.jsx";
import SignUp        from "./pages/SignUp.jsx";
import Error         from "./pages/Error.jsx";
import SignOut       from "./pages/SignOut.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import UserProfile   from "./pages/UserProfile.jsx";
import NoteCreate    from "./pages/NoteCreate.jsx";
import NoteDetail    from "./pages/NoteDetail.jsx";
import MyNotes       from "./pages/MyNotes.jsx";
import SearchNotes   from "./pages/SearchNotes.jsx";
import AllNotes      from "./pages/AllNotes.jsx";

export default function App() {
  return (
    <div data-theme="studybuddy" style="min-height:100vh; display:flex; flex-direction:column; background:var(--bg);">
      <Router root={Layout}>
        <Route path="/"        component={Home} />
        <Route path="/error"   component={Error} />
        <Route path="/user">
          <Route path="/signin"        component={SignIn} />
          <Route path="/signup"        component={SignUp} />
          <Route path="/signout"       component={SignOut} />
          <Route path="/resetpassword" component={ResetPassword} />
        </Route>
        <Route path="/notes/:id" component={NoteDetail} />
        <Route path="/profile" component={AuthBoundary}>
          <Route path="/" component={UserProfile} />
        </Route>
        <Route path="/notes" component={AuthBoundary}>
          <Route path="/create" component={NoteCreate} />
          <Route path="/my"     component={MyNotes} />
          <Route path="/search" component={SearchNotes} />
          <Route path="/all"    component={AllNotes} />
        </Route>
        <Route path="/*" component={NotFound} />
      </Router>
      <Toast />
    </div>
  );
}

function Layout(props) {
  return (
    <>
      <nav class="sb-navbar">
        <a href="/" class="sb-logo">Study<span>Buddy</span></a>
        <div class="sb-nav-links">
          <a href="/notes/search" class="btn-sb">
            <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <span>Pretraga</span>
          </a>
          <Show when={isAuthenticated()}>
            <a href="/notes/my" class="btn-sb">
              <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              <span>Moje bilješke</span>
            </a>
            <Show when={isAdmin()}>
              <a href="/notes/all" class="btn-sb" style="color:var(--warning);">
                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
                <span>Admin</span>
              </a>
            </Show>
            <a href="/notes/create" class="btn-primary" style="margin-left:0.25rem;">+ Nova bilješka</a>
            <a href="/profile" class="btn-sb">
              <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
              <span>Profil</span>
            </a>
            <a href="/user/signout" class="btn-sb" title="Odjava">
              <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </a>
          </Show>
          <Show when={!isAuthenticated()}>
            <a href="/user/signin"  class="btn-ghost">Prijava</a>
            <a href="/user/signup"  class="btn-primary">Registracija</a>
          </Show>
        </div>
      </nav>

      <main style="flex:1;">{props.children}</main>

      <footer style="border-top:1px solid var(--border); padding:1.5rem; text-align:center; font-size:0.8rem; color:var(--text3);">
        © {new Date().getFullYear()} StudyBuddy — Platforma za dijeljenje bilješki i grupno učenje
      </footer>
    </>
  );
}

function AuthBoundary(props) {
  return (
    <Show when={!authLoading()} fallback={
      <div style="display:flex;justify-content:center;align-items:center;min-height:60vh;">
        <div class="spinner"></div>
      </div>
    }>
      {isAuthenticated() ? props.children : <Navigate href="/user/signin" />}
    </Show>
  );
}

function NotFound() {
  return (
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:60vh;gap:1rem;text-align:center;">
      <p style="font-family:var(--font-display);font-size:5rem;font-weight:700;color:var(--surface3);margin:0;line-height:1;">404</p>
      <p style="color:var(--text2);">Stranica ne postoji.</p>
      <a href="/" class="btn-primary">Naslovnica</a>
    </div>
  );
}