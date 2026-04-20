import { Draggable, Droppable } from 'react-beautiful-dnd';
import TaskCard from './TaskCard';
import CreateTask from './CreateTask';
import { taskAPI } from '../utils/api';
import socketService from '../utils/socketService';
import { Trash2 } from 'lucide-react';

function ListComponent({
  list,
  index,
  boardId,
  onDeleteList,
  onTaskClick,
  onTaskCreated,
  onTaskUpdated,
  onTaskDeleted,
}) {

  const handleCreateTask = async (title) => {
    try {
      const response = await taskAPI.createTask({
        title,
        list: list._id,
        board: boardId,
        position: (list.tasks || []).length,
      });
      onTaskCreated(list._id, response.data);
      socketService.emit('taskCreated', {
        boardId,
        task: response.data,
      });
    } catch (error) {
      return;
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskAPI.deleteTask(taskId);
        onTaskDeleted(list._id, taskId);
        socketService.emit('taskDeleted', { boardId, taskId });
      } catch (error) {
        return;
      }
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      const response = await taskAPI.updateTask(taskId, updates);
      onTaskUpdated(response.data);
      socketService.emit('taskUpdated', { boardId, task: response.data });
    } catch (error) {
      return;
    }
  };

  return (
    <Draggable draggableId={list._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`surface-strong backdrop-blur-md border border-cyan-100/20 rounded-xl w-[85vw] max-w-[20rem] sm:w-72 flex-shrink-0 shadow-lg snap-start stagger-in self-start overflow-hidden ${snapshot.isDragging ? 'opacity-70 rotate-2' : ''
            }`}
          style={{ '--stagger': `${Math.min(index * 70, 560)}ms` }}
        >
          <div
            {...provided.dragHandleProps}
            className="px-3.5 py-3 font-semibold flex justify-between items-center bg-black/25 rounded-t-xl border-b border-cyan-100/15"
          >
            <h3 className="truncate text-cyan-50 text-lg tracking-tight">{list.title}</h3>
            <button
              onClick={() => onDeleteList(list._id)}
              className="text-cyan-100/60 hover:text-rose-200 transition-colors p-1 rounded hover:bg-black/25"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <Droppable droppableId={list._id} type="task">
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`p-2.5 min-h-[3.2rem] max-h-[min(55vh,28rem)] overflow-y-auto custom-scrollbar ${snapshot.isDraggingOver ? 'bg-white/10 rounded-lg' : ''
                  }`}
              >
                {(list.tasks || []).map((task, index) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    index={index}
                    onDelete={handleDeleteTask}
                    onUpdate={handleUpdateTask}
                    onClick={() => onTaskClick(task)}
                  />
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          <CreateTask onCreateTask={handleCreateTask} />
        </div>
      )}
    </Draggable>
  );
}

export default ListComponent;
