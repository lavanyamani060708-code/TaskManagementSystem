
const express = require("express");
const router = express.Router();

const Task = require("../models/Task");

// CREATE TASK
router.post("/", async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            status,
            dueDate
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title is required"
            });
        }

        const newTask = new Task({
            title: title.trim(),
            description: description || "",
            priority: priority || "Medium",
            status: status || "Pending",
            dueDate: dueDate || null
        });

        const savedTask = await newTask.save();

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task: savedTask
        });

    } catch (error) {
        console.error("Create Task Error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Failed to create task"
        });
    }
});


// GET ALL TASKS
router.get("/", async (req, res) => {
    try {
        const tasks = await Task.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks: tasks
        });

    } catch (error) {
        console.error("Get Tasks Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch tasks"
        });
    }
});


// GET SINGLE TASK
router.get("/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            task: task
        });

    } catch (error) {
        console.error("Get Single Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch task"
        });
    }
});


// UPDATE TASK
router.put("/:id", async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            status,
            dueDate
        } = req.body;

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            {
                title,
                description,
                priority,
                status,
                dueDate: dueDate || null
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task: updatedTask
        });

    } catch (error) {
        console.error("Update Task Error:", error);

        res.status(500).json({
            success: false,
            message: error.message || "Failed to update task"
        });
    }
});


// DELETE TASK
router.delete("/:id", async (req, res) => {
    try {
        const deletedTask = await Task.findByIdAndDelete(
            req.params.id
        );

        if (!deletedTask) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Delete Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete task"
        });
    }
});


module.exports = router;
