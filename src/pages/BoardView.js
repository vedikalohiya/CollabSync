import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DragDropContext, Droppable } from 'react-beautiful-dnd';
import { getBoardById } from '../redux/slices/boardSlice';
import socketService from '../utils/socketService';
import { boardAPI, listAPI, taskAPI } from '../utils/api';
import ListComponent from '../components/ListComponent';
import CreateList from '../components/CreateList';
import TaskDetailsModal from '../components/TaskDetailsModal';
import InviteMembersModal from '../components/InviteMembersModal';
import { useToast } from '../context/ToastContext';
import { ArrowLeft, UserPlus, Users } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

function BoardView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { currentBoard, isLoading } = useSelector((state) => state.boards);
  const { addToast } = useToast();

  const [lists, setLists] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    dispatch(getBoardById(id));

    socketService.connect();
    socketService.joinBoard(id);

    socketService.on('taskCreated', (task) => {
      if (!task) return;
      setLists((prevLists) =>
        prevLists.map((list) =>
          list._id === task.list
            ? { ...list, tasks: [...list.tasks, task] }
            : list
        )
      );
    });

    socketService.on('taskUpdated', (task) => {
      if (!task) return;
      setLists((prevLists) =>
        prevLists.map((list) =>
          list._id === task.list
            ? {
                ...list,
                tasks: list.tasks.map((t) => (t._id === task._id ? task : t)),
              }
            : list
        )
      );
    });

    socketService.on('taskDeleted', (taskId) => {
      setLists((prevLists) =>
        prevLists.map((list) => ({
          ...list,
          tasks: list.tasks.filter((t) => t._id !== taskId),
        }))
      );
    });

    socketService.on('listCreated', (list) => {
      setLists((prevLists) => [...prevLists, { ...list, tasks: [] }]);
    });

    socketService.on('listDeleted', (listId) => {
      setLists((prevLists) => prevLists.filter((l) => l._id !== listId));
    });

    return () => {
      socketService.leaveBoard(id);
      socketService.off('taskCreated');
      socketService.off('taskUpdated');
      socketService.off('taskDeleted');
      socketService.off('listCreated');
      socketService.off('listDeleted');
    };
  }, [id, user, navigate, dispatch]);

  useEffect(() => {
    if (currentBoard && currentBoard.lists) {
      const sortedLists = [...currentBoard.lists].sort((a, b) => a.position - b.position);
      setLists(sortedLists);
    }
  }, [currentBoard]);

  const onDragEnd = async (result) => {
    const { source, destination, type } = result;

    if (!destination) {
      return;
    }

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    if (type === 'list') {
      const newLists = Array.from(lists);
      const [removed] = newLists.splice(source.index, 1);
      newLists.splice(destination.index, 0, removed);

      setLists(newLists);

      try {
        await listAPI.moveList(removed._id, destination.index);
      } catch (error) {
        setLists(lists);
      }
    } else {
      const sourceListIndex = lists.findIndex((l) => l._id === source.droppableId);
      const destListIndex = lists.findIndex((l) => l._id === destination.droppableId);

      if (sourceListIndex === -1 || destListIndex === -1) return;

      const sourceList = lists[sourceListIndex];
      const destList = lists[destListIndex];

      if (source.droppableId === destination.droppableId) {
        const newTasks = Array.from(sourceList.tasks);
        const [removed] = newTasks.splice(source.index, 1);
        newTasks.splice(destination.index, 0, removed);

        const newLists = [...lists];
        newLists[sourceListIndex] = {
          ...sourceList,
          tasks: newTasks,
        };

        setLists(newLists);

        try {
          await taskAPI.moveTask(
            removed._id,
            sourceList._id,
            destination.index
          );
          socketService.emit('taskMoved', {
            boardId: id,
            taskId: removed._id,
            sourceListId: sourceList._id,
            destListId: sourceList._id,
            sourceIndex: source.index,
            destIndex: destination.index,
          });
        } catch (error) {
          setLists(lists);
        }
      } else {
        const sourceTasks = Array.from(sourceList.tasks);
        const destTasks = Array.from(destList.tasks);
        const [removed] = sourceTasks.splice(source.index, 1);
        destTasks.splice(destination.index, 0, removed);

        const newLists = [...lists];
        newLists[sourceListIndex] = {
          ...sourceList,
          tasks: sourceTasks,
        };
        newLists[destListIndex] = {
          ...destList,
          tasks: destTasks,
        };

        setLists(newLists);

        try {
          await taskAPI.moveTask(removed._id, destList._id, destination.index);
          socketService.emit('taskMoved', {
            boardId: id,
            taskId: removed._id,
            sourceListId: sourceList._id,
            destListId: destList._id,
            sourceIndex: source.index,
            destIndex: destination.index,
          });
        } catch (error) {
          setLists(lists);
        }
      }
    }
  };

  const handleCreateList = async (title) => {
    try {
      const response = await listAPI.createList({
        title,
        board: id,
        position: lists.length,
      });
      setLists((prevLists) => [...prevLists, { ...response.data, tasks: [] }]);
      socketService.emit('listCreated', {
        boardId: id,
        list: response.data,
      });
    } catch (error) {
      addToast('Failed to create list', 'error');
    }
  };

  const handleDeleteList = async (listId) => {
    if (window.confirm('Are you sure you want to delete this list?')) {
      try {
        await listAPI.deleteList(listId);
        setLists((prevLists) => prevLists.filter((l) => l._id !== listId));
        socketService.emit('listDeleted', { boardId: id, listId });
        addToast('List deleted successfully', 'success');
      } catch (error) {
        addToast('Failed to delete list', 'error');
      }
    }
  };

  const handleTaskCreated = (listId, task) => {
    setLists((prevLists) =>
      prevLists.map((list) =>
        list._id === listId
          ? { ...list, tasks: [...list.tasks, task] }
          : list
      )
    );
  };

  const handleTaskUpdatedFromList = (updatedTask) => {
    if (!updatedTask) return;

    setLists((prevLists) =>
      prevLists.map((list) =>
        list._id === updatedTask.list
          ? {
              ...list,
              tasks: list.tasks.map((task) =>
                task._id === updatedTask._id ? updatedTask : task
              ),
            }
          : list
      )
    );
  };

  const handleTaskDeletedFromList = (listId, taskId) => {
    setLists((prevLists) =>
      prevLists.map((list) =>
        list._id === listId
          ? { ...list, tasks: list.tasks.filter((task) => task._id !== taskId) }
          : list
      )
    );
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      const response = await taskAPI.updateTask(taskId, updates);
      const updatedTask = response.data;
      
      setLists((prevLists) =>
        prevLists.map((list) => ({
          ...list,
          tasks: list.tasks.map((t) =>
            t._id === taskId ? updatedTask : t
          ),
        }))
      );
      
      socketService.emit('taskUpdated', { boardId: id, task: updatedTask });
      
      if (selectedTask && selectedTask._id === taskId) {
        setSelectedTask(updatedTask);
      }
    } catch (error) {
      addToast('Failed to update task', 'error');
      throw error;
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskAPI.deleteTask(taskId);
      
      setLists((prevLists) =>
        prevLists.map((list) => ({
          ...list,
          tasks: list.tasks.filter((t) => t._id !== taskId),
        }))
      );
      
      socketService.emit('taskDeleted', { boardId: id, taskId });
      
      if (selectedTask && selectedTask._id === taskId) {
        setIsModalOpen(false);
        setSelectedTask(null);
      }
    } catch (error) {
      throw error;
    }
  };

  const handleInviteMember = async (userId, role) => {
    try {
      await boardAPI.addMember(id, userId, role);
      await dispatch(getBoardById(id));
      addToast('Member invited successfully', 'success');
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to invite member';
      addToast(message, 'error');
      throw error;
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!currentBoard) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Board not found</div>
      </div>
    );
  }

  const ownerId =
    typeof currentBoard.owner === 'object'
      ? currentBoard.owner?._id
      : currentBoard.owner;

  const myMemberEntry = (currentBoard.members || []).find((member) => {
    const memberUserId =
      typeof member?.user === 'object' ? member.user?._id : member?.user;
    return memberUserId === user?._id;
  });

  const canInviteMembers = ownerId === user?._id || myMemberEntry?.role === 'admin';

  return (
    <div
      className="min-h-screen flex flex-col page-enter relative"
      style={{ 
        background: `radial-gradient(circle at 10% 10%, rgba(255,255,255,0.16), transparent 24%), radial-gradient(circle at 85% 15%, rgba(242,182,109,0.17), transparent 30%), linear-gradient(rgba(4, 20, 30, 0.35), rgba(4, 20, 30, 0.5)), linear-gradient(135deg, ${currentBoard.backgroundColor} 0%, ${currentBoard.backgroundColor}cc 100%)`,
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Header */}
      <header className="surface-strong backdrop-blur-md border-b border-cyan-100/20 text-cyan-50 shadow-lg sticky top-0 z-10 w-full">
        <div className="mobile-safe-pad py-4 flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto min-w-0">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-3 sm:px-4 py-2 bg-black/20 hover:bg-black/35 rounded-lg transition-all text-sm font-medium border border-cyan-100/20 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-cyan-50 truncate">{currentBoard.title}</h1>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
            <span className="text-sm font-medium px-3 py-1 bg-black/25 rounded-full border border-cyan-100/20 flex items-center gap-2 text-cyan-100">
              <Users className="w-4 h-4" />
              {currentBoard.members?.length || 0} members
            </span>
            {canInviteMembers && (
              <button
                onClick={() => setIsInviteModalOpen(true)}
                className="px-3 py-2 bg-cyan-400/90 hover:bg-cyan-300 text-slate-900 rounded-lg transition-colors text-sm font-semibold border border-cyan-100/20 flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" /> Invite
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Board Content */}
      <div className="mobile-safe-pad py-4 sm:py-6 overflow-x-auto pb-10 flex-1">
        <div className="mx-auto w-full max-w-[1600px]">
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="board" type="list" direction="horizontal">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="flex items-start content-start gap-4 sm:gap-5 snap-x snap-mandatory w-max min-w-full pb-3"
                >
                  {lists.map((list, index) => (
                    <ListComponent
                      key={list._id}
                      list={list}
                      index={index}
                      boardId={id}
                      onDeleteList={handleDeleteList}
                      onTaskClick={handleTaskClick}
                      onTaskCreated={handleTaskCreated}
                      onTaskUpdated={handleTaskUpdatedFromList}
                      onTaskDeleted={handleTaskDeletedFromList}
                    />
                  ))}
                  {provided.placeholder}
                  <CreateList onCreateList={handleCreateList} />
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      </div>

      <TaskDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={selectedTask}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
      />

      <InviteMembersModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        board={currentBoard}
        currentUserId={user?._id}
        onInvite={handleInviteMember}
      />
    </div>
  );
}

export default BoardView;
