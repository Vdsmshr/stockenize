import { lazy, Suspense, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DemoPage } from "../components/layout/DemoPage";
import {
  Button,
  NoticePanel,
  PaymentMethodOption,
  SurfaceCard,
  TextInput,
  ProfileAvatar,
} from "../components/ui";
import { useAuth } from '../hooks/useAuth'
import { initials } from '../utils/initials'
import { PageHeading } from '../components/ui/PageHeading'
import { useDemo } from "../context/useDemo";
import { investorProfileOnboardingData as data } from "../data/investorProfileOnboarding";
import type { DemoProfile } from "../types/runtime";
import { authService } from "../services/auth.service";
import { friendlyError } from "../services/errors";
import type { ProfileUpdate } from "../services/profile.service";

const WalletSettings = lazy(() => import('../components/ui/WalletSettings').then(module => ({ default: module.WalletSettings })))

export function OnboardingScreen({ editing = false }: { editing?: boolean }) {
  const { state, profile, saveAvatar, busy } = useDemo();
  const picker = useRef<HTMLInputElement>(null);
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [saved, setSaved] = useState(false);

  async function updatePhoto(file: File | null) {
    setPhotoMessage("");
    setPhotoError("");
    try {
      await saveAvatar(file);
      setPhotoMessage(file ? "Profile photo updated." : "Profile photo removed.");
    } catch (err) {
      setPhotoError(friendlyError(err));
    } finally {
      if (picker.current) picker.current.value = "";
    }
  }
  const [alias, setAlias] = useState(editing ? state.profile.alias : "");
  const [risk, setRisk] = useState<DemoProfile["risk"]>(state.profile.risk);
  const [type, setType] = useState<DemoProfile["investorType"]>(
    state.profile.investorType,
  );
  const [error, setError] = useState("");
  const [nameError, setNameError] = useState("");
  const navigate = useNavigate();

  async function save(changes: ProfileUpdate) {
    setNameError("");
    setError("");
    setSaved(false);
    try {
      await profile(changes);
      if (editing) setSaved(true);
      else navigate("/", { replace: true });
    } catch (err) {
      setError(friendlyError(err));
    }
  }
  return (
    <DemoPage
      title={editing ? "Edit profile" : "Investor profile"}
      back={state.profile.complete && !editing ? "/profile" : undefined}
    >
      <PageHeading title={editing ? "Edit profile" : "Make this account yours"}
        description={editing ? "Update your photo, display name, and investor preferences." : "You can keep your current profile and make changes later."} />
      {editing && <SurfaceCard className="flex flex-col gap-space-md">
        <ProfileAvatar src={state.profile.avatarSrc} initials={initials(state.profile.alias)} alt="Profile photo" size="large" />
        <label className="text-body-sm font-semibold" htmlFor="profile-photo">Profile photo</label>
        <input ref={picker} id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy}
          aria-describedby="photo-hint" className="w-full min-w-0 rounded text-body-sm"
          onChange={event => { const file = event.target.files?.[0]; if (file) void updatePhoto(file); }} />
        <p id="photo-hint" className="text-body-sm text-on-surface-variant">JPEG, PNG, or WebP, up to 2 MB.</p>
        {state.profile.avatarSrc && <Button variant="secondary" disabled={busy} onClick={() => void updatePhoto(null)}>Remove photo</Button>}
        {photoMessage && <p role="status">{photoMessage}</p>}
        {photoError && <NoticePanel variant="error">{photoError}</NoticePanel>}
      </SurfaceCard>}
      <form
        className="flex flex-col gap-space-lg"
        onSubmit={(e) => {
          e.preventDefault();
          const name = alias.trim();
          if ((editing || name) && name !== state.profile.alias && name.length < 2) {
            setNameError("Use a name of 2–40 characters.");
            return;
          }
          void save({
            alias: name && name !== state.profile.alias ? name : undefined,
            risk: risk !== state.profile.risk ? risk : undefined,
            investorType: type !== state.profile.investorType ? type : undefined,
            complete: state.profile.complete ? undefined : true,
          });
        }}
      >
        <TextInput
          label="Display name"
          value={alias}
          maxLength={40}
          onChange={(e) => { setAlias(e.target.value); setNameError(""); }}
          error={nameError || undefined}
          helperText={editing ? undefined : `Optional. Current display name: ${state.profile.alias}.`}
          required={editing}
        />
        <fieldset className="flex flex-col gap-space-sm">
          <legend className="mb-space-sm text-body-md font-semibold">
            Investor type
          </legend>
          {data.investorTypes.map((o) => (
            <PaymentMethodOption
              key={o.id}
              name="type"
              value={o.id}
              title={o.label}
              description={o.description}
              checked={type === o.id}
              onChange={() => setType(o.id)}
            />
          ))}
        </fieldset>
        <fieldset className="flex flex-col gap-space-sm">
          <legend className="mb-space-sm text-body-md font-semibold">
            Risk preference
          </legend>
          {data.riskProfiles.map((o) => (
            <PaymentMethodOption
              key={o.id}
              name="risk"
              value={o.id}
              title={o.label}
              description={o.description}
              checked={risk === o.id}
              onChange={() => setRisk(o.id)}
            />
          ))}
        </fieldset>
        {error && <NoticePanel variant="error">{error}</NoticePanel>}
        <Button type="submit" loading={busy}>
          {editing ? "Save changes" : "Save profile & continue"}
        </Button>
      </form>
      {!editing && !state.profile.complete && <Button variant="secondary" disabled={busy} onClick={() => void save({ complete: true })}>Continue with current profile</Button>}
      {saved && <NoticePanel variant="success">Profile changes saved.</NoticePanel>}
      {editing && <Button variant="ghost" onClick={() => navigate("/profile")}>Back to Profile</Button>}
      {!state.profile.complete && (
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => {
            void authService
              .logout()
              .catch((err) => setError(friendlyError(err)));
          }}
        >
          Sign out
        </Button>
      )}
    </DemoPage>
  );
}
export function ProfileScreen() {
  const { state } = useDemo();
  const { session } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <DemoPage title="Profile" tab="profile">
      <PageHeading title="Profile" description="Manage your account, preferences, and connected wallet." />
      <SurfaceCard>
        <ProfileAvatar src={state.profile.avatarSrc} initials={initials(state.profile.alias)} alt="Profile photo" size="large" />
        <h2 className="text-headline-md font-semibold break-words">
          {state.profile.alias}
        </h2>
        <p className="mt-space-sm text-body-md text-on-surface-variant">
          {state.profile.investorType} · {state.profile.risk} preference
        </p>
      </SurfaceCard>
      <Button variant="secondary" onClick={() => navigate("/profile/edit")}>
        Edit Profile
      </Button>
      <Button variant="secondary" onClick={() => navigate("/update-password")}>
        Change password
      </Button>
      <Button variant="secondary" onClick={() => navigate("/", { state: { replayTutorial: true } })}>Replay Tutorial</Button>
      {session && <Suspense fallback={<p role="status">Loading wallet controls…</p>}>
        <WalletSettings key={session.user.id} userId={session.user.id} />
      </Suspense>}
      {error && <NoticePanel variant="error">{error}</NoticePanel>}
      <Button
        variant="secondary"
        loading={busy}
        onClick={() => {
          setBusy(true);
          void authService
            .logout()
            .then(() => navigate("/login", { replace: true }))
            .catch((err) => setError(friendlyError(err)))
            .finally(() => setBusy(false));
        }}
      >
        Log out
      </Button>
    </DemoPage>
  );
}
