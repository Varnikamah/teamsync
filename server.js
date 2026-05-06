const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/teamsync')
  .then(() => console.log("Db Connected"))
  .catch((err) => console.log("db error", err));

const Task = mongoose.model('Task', {
    Priority: String,
    Task_title: String,
    Description: String, 
    DueDate:String
});
const User = mongoose.model('User', {
    full_name: { type: String, required: true },
    email: { type: String, required: true, unique: true }, 
    password: { type: String, required: true }
});

app.post('/register', async (req, res) => {
    try {
        const { name, email, pass } = req.body; 
        const newUser = new User({ full_name: name, email, password: pass });
        await newUser.save();
        res.status(201).send("User Registered Successfully! 🎉");
    } catch (err) {
        res.status(500).send("Registration fail: " + err.message);
    }
});
app.post('/login', async (req, res) => {
    try {
        const { email, pass } = req.body;
        
        const user = await User.findOne({ email: email });

        if (!user) {
            return res.status(404).send("User nahi mila!");
        }

        if (user.password === pass) {
            res.status(200).json({ 
                message: "Login Successful! Welcome " + user.full_name,
                user: { name: user.full_name, email: user.email } 
            });
        } else {
            res.status(401).send("Galat Password!");
        }
    } catch (err) {
        res.status(500).send("Login error: " + err.message);
    }
});

app.post('/add-task', async (req, res) => {
    try {
        
        const newTask = new Task({ 
            Task_title: req.body.Task_title, 
            Description: req.body.Description,
            Priority: req.body.Priority ,
            DueDate:req.body.DueDate
        });

        await newTask.save();
        res.json({ message: "Task save ho gaya!" });
        console.log("MongoDB mein data gaya:", req.body);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Nahi ho paya save" });
    }
});

// app.listen(5000, () => {
//     console.log("Server chalu hai port 5000 par");
// });

app.get('/get-task', async (req,res) =>{

    try {
    const allTasks=await Task.find();

    res.json (allTasks); 
    } catch(err) {
        res.status(500).send("database error");
    }
}); 

app.delete('/delete-task/:title', async (req, res) => {
    try {
        const titleToDelete = req.params.title;
        await Task.findOneAndDelete({ Task_title: titleToDelete }); 
        res.send("Task Deleted");
    } catch (err) {
        res.status(500).send("Delete nahi ho paya");
    }
});

app.put('/update-task/:oldTitle', async(req,res) => {
    try {
        const titleToFind = req.params.oldTitle;
        const {newTitle,newDesc,newPrio,newDate} = req.body;

        await Task.findOneAndUpdate (
            {Task_title:titleToFind},
            {Task_title:newTitle,
             Description:newDesc,
             Priority:newPrio,
             DueDate:newDate
            }
         );
        res.send("done");
      }
      catch (err){
          res.status(500).send("update fail")
      }
})

// app.patch('/api/tasks/:id', async (req, res) => {
//     try {
//         const { id } = req.params;
//         const updatedTask = await Task.findByIdAndUpdate(id, req.body, { new: true });
        
//         if (!updatedTask) return res.status(404).send("Task nahi mila!");
        
//         res.json(updatedTask);
//     } catch (error) {
//         res.status(500).send("Server Error: " + error.message);
//     }
// });

app.listen(5000, () => {
    console.log("Server chalu hai port 5000 par");
});