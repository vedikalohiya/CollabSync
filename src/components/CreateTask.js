import { useState } from 'react';

function CreateTask({ onCreateTask }) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim()) {
      onCreateTask(title.trim());
      setTitle('');
      setIsAdding(false);
    }
  };

  if (!isAdding) {
    return (
      <div className="p-2.5 pt-0">
        <button
          onClick={() => setIsAdding(true)}
          className="w-full text-left px-3 py-2 text-cyan-100/85 hover:bg-white/10 rounded-lg transition-colors border border-transparent hover:border-cyan-100/20"
        >
          + Add a card
        </button>
      </div>
    );
  }

  return (
    <div className="p-2.5 pt-0">
      <form onSubmit={handleSubmit}>
        <textarea
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a title for this card..."
          autoFocus
          className="w-full px-3 py-2 border border-cyan-100/30 rounded-lg bg-black/20 text-cyan-50 placeholder-cyan-100/50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent resize-none"
          rows="3"
        />
        <div className="flex gap-2 mt-2">
          <button
            type="submit"
            className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-900 rounded-lg hover:from-cyan-300 hover:to-teal-300 transition-colors font-semibold"
          >
            Add Card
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

export default CreateTask;
