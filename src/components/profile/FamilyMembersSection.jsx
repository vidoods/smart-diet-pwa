import React, { useState } from 'react';
import { UserPlus, Link2, Copy, Trash2, RefreshCw } from 'lucide-react';
import { calculateProfileMetrics } from '../../utils/dietEngine';
import ManualMemberForm from './ManualMemberForm';
import { useLanguage } from '../../context/LanguageContext';

export default function FamilyMembersSection({
  manualMembers,
  onAddManualMember,
  onRemoveManualMember,
  linkedMembers,
  onUpdateMemberSyncPref,
  onRemoveLinkedMember,
  onCreateInviteLink
}) {
  const { t } = useLanguage();
  const [showManualForm, setShowManualForm] = useState(false);
  const [inviteUrl, setInviteUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [creatingInvite, setCreatingInvite] = useState(false);

  const handleGenerateInvite = async () => {
    setCreatingInvite(true);
    try {
      const link = await onCreateInviteLink();
      setInviteUrl(link);
    } finally {
      setCreatingInvite(false);
    }
  };

  const handleCopyInvite = () => {
    if (!inviteUrl) return;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4 transition-colors">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {t('profile.familyTitle')}
        </h3>
      </div>

      {/* Кнопки добавления: вручную или по ссылке */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setShowManualForm(!showManualForm)}
          className="tap-spring py-2.5 px-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-200 dark:border-emerald-800/60 transition"
        >
          <UserPlus className="w-4 h-4" /> {t('profile.addManual')}
        </button>
        <button
          type="button"
          onClick={handleGenerateInvite}
          disabled={creatingInvite}
          className="tap-spring py-2.5 px-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 border border-transparent dark:border-slate-700 transition"
        >
          <Link2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {t('profile.inviteByLink')}
        </button>
      </div>

      {/* Сгенерированная ссылка */}
      {inviteUrl && (
        <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl p-3 space-y-2">
          <p className="text-[11px] text-slate-600 dark:text-slate-300">
            {t('profile.inviteLinkDesc')}
          </p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={inviteUrl}
              className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1.5 text-[11px] text-slate-600 dark:text-slate-300"
            />
            <button
              type="button"
              onClick={handleCopyInvite}
              className="tap-spring px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shrink-0"
            >
              <Copy className="w-3.5 h-3.5" /> {copied ? t('profile.copied') : t('profile.copy')}
            </button>
          </div>
        </div>
      )}

      {/* Форма ручного добавления */}
      {showManualForm && (
        <ManualMemberForm
          onAddMember={(newMember) => {
            onAddManualMember(newMember);
            setShowManualForm(false);
          }}
          onCancel={() => setShowManualForm(false)}
        />
      )}

      {/* Список членов семьи */}
      <div className="space-y-3">
        {manualMembers.length === 0 && linkedMembers.length === 0 ? (
          <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-2">
            {t('profile.emptyFamily')}
          </p>
        ) : (
          <>
            {manualMembers.map((m) => {
              const mm = calculateProfileMetrics(m.profile);
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 rounded-2xl px-3.5 py-2.5 transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {m.profile.name}{' '}
                      <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">({t('profile.manualProfile')})</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {m.profile.weight} {t('common.kg')} • {m.profile.height} {t('common.cm')} • {t('profile.norma')} {mm?.targetKcal} {t('common.kcal')}
                    </div>
                  </div>
                  <button
                    onClick={() => onRemoveManualMember(m.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}

            {linkedMembers.map((m) => {
              const mm = calculateProfileMetrics(m.profile);
              return (
                <div
                  key={m.id}
                  className="bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 rounded-2xl p-3.5 space-y-2.5 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-emerald-950 dark:text-emerald-200">
                        {m.profile.name}{' '}
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">({t('profile.linked')})</span>
                      </div>
                      <div className="text-[11px] text-emerald-800/80 dark:text-emerald-400/80">
                        {m.profile.weight} {t('common.kg')} • {m.profile.height} {t('common.cm')} • {t('profile.norma')} {mm?.targetKcal} {t('common.kcal')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(t('profile.removeMemberConfirm', { name: m.profile.name }))) {
                          onRemoveLinkedMember(m.id);
                        }
                      }}
                      title={t('profile.removeMemberTitle')}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-slate-800 border border-rose-200 dark:border-rose-900/60 px-2.5 py-1.5 rounded-xl transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> {t('profile.removeMember')}
                    </button>
                  </div>

                  {/* Подтягивать ли индивидуальный выбор блюд */}
                  <label className="flex items-center justify-between bg-white/90 dark:bg-slate-900/90 rounded-xl px-3 py-2 border border-emerald-200/60 dark:border-emerald-800/50 cursor-pointer transition-colors">
                    <span className="text-[11px] text-slate-700 dark:text-slate-300 font-medium pr-2">
                      {t('profile.pullMeals', { name: m.profile.name })}
                    </span>
                    <input
                      type="checkbox"
                      checked={Boolean(m.useMemberMeals)}
                      onChange={(e) => onUpdateMemberSyncPref(m.id, 'useMemberMeals', e.target.checked)}
                      className="w-4 h-4 rounded accent-emerald-600 shrink-0"
                    />
                  </label>

                  {/* Транслировать ли меню в профиль этого участника */}
                  <label className="flex items-center justify-between bg-white/90 dark:bg-slate-900/90 rounded-xl px-3 py-2 border border-emerald-200/60 dark:border-emerald-800/50 cursor-pointer transition-colors">
                    <div className="pr-2">
                      <div className="text-[11px] text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1">
                        <RefreshCw className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> {t('profile.pushMenu', { name: m.profile.name })}
                      </div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500">
                        {m.allowHostMenuSync
                          ? t('profile.pushMenuAllowed')
                          : t('profile.pushMenuPending')}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={Boolean(m.pushMyMenu)}
                      onChange={(e) => onUpdateMemberSyncPref(m.id, 'pushMyMenu', e.target.checked)}
                      className="w-4 h-4 rounded accent-emerald-600 shrink-0"
                    />
                  </label>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
