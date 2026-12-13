
const mongoose = require('mongoose');
const Task = require('../models/Task');

function validateTask(data) {
  const { title, description, subject, priority, dueDate, status } = data;

  if (typeof title !== 'string' || !title.trim()) {
    return 'Task title is required';
  }

  if (typeof subject !== 'string' || !subject.trim()) {
    return 'Subject is required';
  }

  if (title.trim().length > 150 || subject.trim().length > 100) {
    return 'Title or subject is too long';
  }

  if (description !== undefined &&
      (typeof description !== 'string' || description.length > 1000)) {
    return 'Invalid task description';
  }

  if (!dueDate || typeof dueDate !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
    return 'A valid due date is required';
  }

  const date = new Date(dueDate);

  if (Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== dueDate) {
    return 'Invalid due date';
  }

  if (!['Low', 'Medium', 'High'].includes(priority)) {
    return 'Invalid priority';
  }

  if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
    return 'Invalid status';
  }

  return null;
}

function getTaskData(body) {
  return {
    title: body.title,
    description: body.description || '',
    subject: body.subject,
    priority: body.priority,
    dueDate: body.dueDate,
    status: body.status
  };
}

// Create a new task
async function createTask(req, res) {
  try {
    const validationError = validateTask(req.body || {});

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const task = await Task.create({
      ...getTaskData(req.body),
      userId: req.user._id
    });

    res.status(201).json(task);

  } catch (error) {
    console.error('Create task error:', error.message);

    res.status(500).json({
      message: 'Unable to create task'
    });
  }
}

// Get all tasks belonging to the logged-in user
async function getTasks(req, res) {
  try {
    const tasks = await Task.find({
      userId: req.user._id
    }).sort({ dueDate: 1 });

    res.status(200).json(tasks);

  } catch (error) {
    console.error('Get tasks error:', error.message);

    res.status(500).json({
      message: 'Unable to retrieve tasks'
    });
  }
}

// Get a single task
async function getTaskById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid task ID'
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json(task);

  } catch (error) {
    console.error('Get task error:', error.message);

    res.status(500).json({
      message: 'Unable to retrieve task'
    });
  }
}

// Update an existing task
async function updateTask(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid task ID'
      });
    }

    const validationError = validateTask(req.body || {});

    if (validationError) {
      return res.status(400).json({
        message: validationError
      });
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      getTaskData(req.body),
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json(task);

  } catch (error) {
    console.error('Update task error:', error.message);

    res.status(500).json({
      message: 'Unable to update task'
    });
  }
}

// Delete a task
async function deleteTask(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid task ID'
      });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json({
      message: 'Task deleted successfully'
    });

  } catch (error) {
    console.error('Delete task error:', error.message);

    res.status(500).json({
      message: 'Unable to delete task'
    });
  }
}

// Update only the task status
async function updateTaskStatus(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid task ID'
      });
    }

    const { status } = req.body || {};

    if (!['Pending', 'In Progress', 'Completed'].includes(status)) {
      return res.status(400).json({
        message: 'Invalid task status'
      });
    }

    const task = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id
      },
      { status },
      {
        new: true,
        runValidators: true
      }
    );

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    res.status(200).json(task);

  } catch (error) {
    console.error('Update status error:', error.message);

    res.status(500).json({
      message: 'Unable to update task status'
    });
  }
}

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus
};
