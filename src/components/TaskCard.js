import { Draggable } from 'react-beautiful-dnd';
import { Calendar, Trash2, CheckCircle, Flag } from 'lucide-react';

function TaskCard({ task, index, onDelete, onUpdate, onClick }) {
  const handleToggleComplete = (e) => {
    e.stopPropagation();
    onUpdate(task._id, { isCompleted: !task.isCompleted });
  };

  const priorityColors = {
    low: 'bg-emerald-100 text-emerald-800',
    medium: 'bg-amber-100 text-amber-800',
    high: 'bg-orange-100 text-orange-800',
    urgent: 'bg-rose-100 text-rose-800',
  };

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={`bg-slate-50/95 backdrop-blur-sm rounded-xl shadow-sm p-3 mb-2.5 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 transition-all border border-transparent hover:border-cyan-300/50 group stagger-in ${snapshot.isDragging ? 'opacity-90 rotate-2 scale-105 shadow-xl' : ''
            } ${task.isCompleted ? 'opacity-60 bg-gray-50/50' : ''}`}
          style={{ '--stagger': `${Math.min(index * 35, 350)}ms` }}
        >
          <div>
            <div className="flex justify-between items-start gap-2">
              <h4
                className={`font-medium text-slate-900 flex-1 leading-snug ${task.isCompleted ? 'line-through text-slate-500' : ''
                  }`}
              >
                {task.title}
              </h4>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task._id);
                }}
                className="text-slate-400 hover:text-rose-500 transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {task.description && (
              <p className="text-sm text-slate-600 mt-2 line-clamp-2">
                {task.description}
              </p>
            )}

            <div className="flex items-center gap-2 mt-3 flex-wrap">
              {task.priority && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1 ${priorityColors[task.priority]
                    }`}
                >
                  <Flag className="w-3 h-3" /> {task.priority}
                </span>
              )}

              {task.dueDate && (
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}

              <button
                onClick={handleToggleComplete}
                className={`ml-auto text-[11px] px-2 py-1 rounded transition-colors flex items-center gap-1 ${task.isCompleted
                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                  }`}
              >
                <CheckCircle className="w-3 h-3" /> {task.isCompleted ? 'Done' : 'Mark Done'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}

export default TaskCard;
