import { useMemo, useState } from 'react';
import { Search, UserPlus, Check, Loader2 } from 'lucide-react';
import Modal from './Modal';
import { userAPI } from '../utils/api';

function InviteMembersModal({
  isOpen,
  onClose,
  board,
  currentUserId,
  onInvite,
}) {
  const [emailQuery, setEmailQuery] = useState('');
  const [role, setRole] = useState('member');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [invitingUserId, setInvitingUserId] = useState('');

  const memberIdSet = useMemo(() => {
    const ids = (board?.members || []).map((member) =>
      typeof member?.user === 'object' ? member.user?._id : member?.user
    );
    return new Set(ids.filter(Boolean));
  }, [board]);

  const handleSearch = async (e) => {
    e.preventDefault();

    const query = emailQuery.trim();
    if (!query) return;

    setIsSearching(true);
    try {
      const response = await userAPI.searchUsers(query);
      setResults(response.data || []);
    } catch (error) {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleInvite = async (userId) => {
    setInvitingUserId(userId);
    try {
      await onInvite(userId, role);
      setResults((prev) => prev.filter((user) => user._id !== userId));
    } finally {
      setInvitingUserId('');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite Members">
      <form onSubmit={handleSearch} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-cyan-100 mb-2">
            Search by Email
          </label>
          <div className="flex gap-2">
            <input
              type="email"
              value={emailQuery}
              onChange={(e) => setEmailQuery(e.target.value)}
              placeholder="teammate@example.com"
              className="flex-1 px-4 py-2.5 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 placeholder-cyan-100/50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-900 rounded-lg hover:from-cyan-300 hover:to-teal-300 transition-colors font-semibold flex items-center gap-2"
              disabled={isSearching}
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-cyan-100 mb-2">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-4 py-2.5 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent outline-none"
          >
            <option value="member" className="bg-slate-900">Member</option>
            <option value="admin" className="bg-slate-900">Admin</option>
            <option value="viewer" className="bg-slate-900">Viewer</option>
          </select>
        </div>
      </form>

      <div className="mt-5 space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-1">
        {results.map((foundUser) => {
          const isSelf = foundUser._id === currentUserId;
          const isMember = memberIdSet.has(foundUser._id);
          const disabled = isSelf || isMember || invitingUserId === foundUser._id;

          return (
            <div
              key={foundUser._id}
              className="surface-strong rounded-lg p-3 flex items-center justify-between gap-3 border border-cyan-100/15"
            >
              <div className="min-w-0">
                <p className="text-cyan-50 font-medium truncate">{foundUser.name}</p>
                <p className="text-cyan-100/75 text-sm truncate">{foundUser.email}</p>
              </div>

              {isMember ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold border border-emerald-300/25 flex items-center gap-1">
                  <Check className="w-3 h-3" /> Member
                </span>
              ) : isSelf ? (
                <span className="px-2.5 py-1 rounded-full bg-slate-500/25 text-cyan-100 text-xs font-semibold border border-cyan-100/20">
                  You
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleInvite(foundUser._id)}
                  disabled={disabled}
                  className="px-3 py-1.5 rounded-lg bg-cyan-400/90 hover:bg-cyan-300 text-slate-900 text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1"
                >
                  {invitingUserId === foundUser._id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="w-3.5 h-3.5" />
                  )}
                  Invite
                </button>
              )}
            </div>
          );
        })}

        {!isSearching && results.length === 0 && (
          <p className="text-cyan-100/70 text-sm text-center py-3">
            Search for a teammate email to invite them.
          </p>
        )}
      </div>
    </Modal>
  );
}

export default InviteMembersModal;
