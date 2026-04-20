import { useState, useEffect } from 'react';
import Modal from './Modal';
import { useToast } from '../context/ToastContext';

function TaskDetailsModal({ isOpen, onClose, task, onUpdate, onDelete }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
    });
    const { addToast } = useToast();

    useEffect(() => {
        if (task) {
            setFormData({
                title: task.title || '',
                description: task.description || '',
                priority: task.priority || 'medium',
                dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
            });
        }
    }, [task]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await onUpdate(task._id, formData);
            addToast('Task updated successfully', 'success');
            onClose();
        } catch (error) {
            addToast('Failed to update task', 'error');
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await onDelete(task._id);
                addToast('Task deleted successfully', 'success');
                onClose();
            } catch (error) {
                addToast('Failed to delete task', 'error');
            }
        }
    };

    if (!task) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Task Details">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-cyan-100 mb-2">
                        Title
                    </label>
                    <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent transition-all outline-none"
                        placeholder="Task title"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-cyan-100 mb-2">
                        Description
                    </label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent transition-all outline-none min-h-[120px]"
                        placeholder="Add a more detailed description..."
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-cyan-100 mb-2">
                            Priority
                        </label>
                        <select
                            name="priority"
                            value={formData.priority}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent transition-all outline-none appearance-none"
                        >
                            <option value="low" className="bg-gray-800">Low</option>
                            <option value="medium" className="bg-gray-800">Medium</option>
                            <option value="high" className="bg-gray-800">High</option>
                            <option value="urgent" className="bg-gray-800">Urgent</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-cyan-100 mb-2">
                            Due Date
                        </label>
                        <input
                            type="date"
                            name="dueDate"
                            value={formData.dueDate}
                            onChange={handleChange}
                            className="w-full px-4 py-3 bg-black/25 border border-cyan-100/25 rounded-lg text-cyan-50 focus:ring-2 focus:ring-cyan-300 focus:border-transparent transition-all outline-none"
                        />
                    </div>
                </div>

                <div className="flex gap-4 pt-4 border-t border-cyan-100/20">
                    <button
                        type="submit"
                        className="flex-1 bg-gradient-to-r from-cyan-400 to-teal-400 hover:from-cyan-300 hover:to-teal-300 text-slate-900 py-2.5 rounded-lg transition-colors font-semibold shadow-lg"
                    >
                        Save Changes
                    </button>
                    <button
                        type="button"
                        onClick={handleDelete}
                        className="px-6 bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 hover:text-rose-100 py-2.5 rounded-lg transition-colors font-medium border border-rose-300/30"
                    >
                        Delete
                    </button>
                </div>
            </form>
        </Modal>
    );
}

export default TaskDetailsModal;
