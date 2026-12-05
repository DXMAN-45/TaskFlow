"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Camera,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  UserRound,
} from "lucide-react";

export default function ProfileSettings({
  initialName = "",
  initialUsername = "",
  email = "",
  avatarUrl = null,
  providerImage = null,
  userId = "",
}) {
  const router = useRouter();
  const { update } = useSession();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);

  const [currentAvatar, setCurrentAvatar] = useState(avatarUrl);
  const [previewAvatar, setPreviewAvatar] = useState(null);

  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const [notice, setNotice] = useState({
    type: "",
    message: "",
  });

  const displayedImage =
    previewAvatar || currentAvatar || providerImage;

  const initials = (name || username || "U")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const showNotice = (type, message) => {
    setNotice({ type, message });
  };

  const refreshProfile = async () => {
    try {
      if (typeof update === "function") {
        await update();
      }
    } catch (error) {
      console.error("Session refresh error:", error);
    }

    router.refresh();
  };

  // SAVE NAME AND USERNAME
  const handleSaveProfile = async (event) => {
    event.preventDefault();

    if (isSaving) return;

    setNotice({ type: "", message: "" });

    setIsSaving(true);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          username,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update profile");
      }

      setName(data.user.name);
      setUsername(data.user.username);

      await refreshProfile();

      showNotice("success", "Your profile has been updated.");
    } catch (error) {
      showNotice(
        "error",
        error.message || "Unable to update your profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // SELECT AND UPLOAD PROFILE PICTURE
  const handleAvatarSelection = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setNotice({ type: "", message: "" });

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      showNotice(
        "error",
        "Please select a PNG, JPEG, or WebP image."
      );

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotice(
        "error",
        "Your profile picture must be smaller than 5 MB."
      );

      event.target.value = "";
      return;
    }

    const temporaryPreview = URL.createObjectURL(file);

    setPreviewAvatar(temporaryPreview);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const response = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to upload picture");
      }

      setCurrentAvatar(data.avatarUrl);
      setPreviewAvatar(null);

      await refreshProfile();

      showNotice(
        "success",
        "Your profile picture has been updated."
      );
    } catch (error) {
      setPreviewAvatar(null);

      showNotice(
        "error",
        error.message || "Unable to upload profile picture."
      );
    } finally {
      URL.revokeObjectURL(temporaryPreview);
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  // REMOVE CUSTOM PROFILE PICTURE
  const handleRemoveAvatar = async () => {
    if (!currentAvatar || isRemoving) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove your profile picture?"
    );

    if (!confirmed) return;

    setNotice({ type: "", message: "" });
    setIsRemoving(true);

    try {
      const response = await fetch("/api/profile/avatar", {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to remove picture");
      }

      setCurrentAvatar(null);
      setPreviewAvatar(null);

      await refreshProfile();

      showNotice(
        "success",
        "Your custom profile picture has been removed."
      );
    } catch (error) {
      showNotice(
        "error",
        error.message || "Unable to remove profile picture."
      );
    } finally {
      setIsRemoving(false);
    }
  };

  const isBusy = isSaving || isUploading || isRemoving;

  return (
    <div className="space-y-6">
      {/* PROFILE DETAILS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UserRound className="h-5 w-5" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Profile Information
              </h2>

              <p className="text-xs text-slate-500 sm:text-sm">
                Manage your personal information and profile picture
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-7 p-5 sm:p-7">
          {/* PROFILE PICTURE */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0">
              {displayedImage ? (
                <img
                  src={displayedImage}
                  alt="Profile picture"
                  className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md ring-1 ring-slate-200"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-2xl font-bold text-blue-700 ring-4 ring-white shadow-md">
                  {initials}
                </div>
              )}

              {(isUploading || isRemoving) && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/50 text-white">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              )}

              <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white">
                <Camera className="h-4 w-4" />
              </span>
            </div>

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-slate-900">
                Profile Picture
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                Upload a picture to personalize your TaskFlow account.
                PNG, JPEG or WebP, maximum 5 MB.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarSelection}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4" />
                      Change picture
                    </>
                  )}
                </button>

                {currentAvatar && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    disabled={isBusy}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isRemoving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Removing...
                      </>
                    ) : (
                      <>
                        <Trash2 className="h-4 w-4" />
                        Remove picture
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100" />

          {/* NAME AND USERNAME FORM */}
          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Full Name
              </label>

              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                maxLength={80}
                required
                disabled={isBusy}
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
              />
            </div>

            <div>
              <label
                htmlFor="profile-username"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Username
              </label>

              <div className="flex min-h-12 items-center rounded-xl border border-slate-200 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
                <span className="mr-2 text-sm text-slate-400">@</span>

                <input
                  id="profile-username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="your_username"
                  minLength={3}
                  maxLength={20}
                  required
                  disabled={isBusy}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="w-full border-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:bg-slate-50"
                />
              </div>

              <p className="mt-2 text-xs text-slate-400">
                3–20 characters. Use lowercase letters, numbers, and
                underscores.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                readOnly
                className="min-h-12 w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-500 outline-none"
              />

              <p className="mt-2 text-xs text-slate-400">
                Your account email cannot be changed here.
              </p>
            </div>

            {notice.message && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${
                  notice.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
              >
                {notice.type === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}

                <span>{notice.message}</span>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              {userId && (
                <p className="break-all text-xs text-slate-400">
                  User ID: {userId}
                </p>
              )}

              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60 sm:ml-auto"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving changes...
                  </>
                ) : (
                  "Save Profile"
                )}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}