import { useState } from 'react';
import { Plus } from 'lucide-react';

function CreateList({ onCreateList }) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim()) {
      onCreateList(title.trim());
      setTitle('');
      setIsAdding(false);
    }
  };

  if (!isAdding) {
    return (
      <div className="w-[85vw] max-w-[20rem] sm:w-72 flex-shrink-0 snap-start self-start stagger-in">
        <button
          onClick={() => setIsAdding(true)}
          className="w-full min-h-[108px] px-4 py-4 rounded-xl border border-dashed border-cyan-100/35 bg-black/20 hover:bg-black/30 text-cyan-50 transition-all text-left"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-cyan-300/25 text-cyan-100 mb-3">
            <Plus className="w-4 h-4" />
          </span>
          <p className="font-semibold leading-tight">Add another list</p>
          <p className="text-xs text-cyan-100/75 mt-1">Create a new column for tasks</p>
        </button>
      </div>
    );
  }

  return (
    <div className="surface-strong rounded-xl w-[85vw] max-w-[20rem] sm:w-72 flex-shrink-0 p-3 snap-start self-start">
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter list title..."
          autoFocus
          className="w-full px-3 py-2 border border-cyan-100/30 rounded-lg bg-black/20 text-cyan-50 placeholder-cyan-100/50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent"
        />
        <div className="flex gap-2 mt-2">
          <button
            type="submit"
            className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-900 rounded-lg hover:from-cyan-300 hover:to-teal-300 transition-colors font-semibold"
          >
            Add List
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(false);
              setTitle('');
            }}
            className="px-4 py-2 text-cyan-100 hover:bg-black/30 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateList;
