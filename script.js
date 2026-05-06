const task_input = document.getElementById('task_input');
const desc_input = document.getElementById('desc_input'); 
const prio_input = document.getElementById('prio_input'); 
const date_input = document.getElementById('date_input'); 
const addTask_btn = document.getElementById('add_task');
const to_doSection = document.querySelector('#todo_list'); 


function renderCard(Title,Description,Priority,DueDate) {
        const newcard = document.createElement('div');
            newcard.className = 'cards';
            newcard.innerHTML = `
                <span style="font-weight:bold; color:red;">${Priority}</span>
                <h4>${Title}</h4>
                <p>${Description}</p>
                <small>Due: ${DueDate}</small> 
                <button class="delete_btn" onclick ="deleteTask('${Title}')">Delete</button>
                <button class="edit_btn" onclick="EditCard('${Title},${Description},${Priority},${DueDate}')">"Edit"</button>
            `;

            to_doSection.prepend(newcard);

}

window.onload= async() => {
    try {
        const response = await fetch('http://localhost:5000/get-task');
         if (response.ok) {
            const tasks= await response.json();

            tasks.forEach(task => {
                renderCard(task.Task_title,task.Description,task.Priority,task.DueDate);
               })
                console.log("All old tasks are loaded");
         } 
    }catch (err) {
        console.log("there is error",err);
    }
};

async function deleteTask(taskTitle) {
    if(confirm("Surely want to delete the project?")) {
        const response=await fetch(`http://localhost:5000/delete-task/${taskTitle}`,{
        method:'DELETE'
    });
    if (response.ok) {
        location.reload();
    }
}

}

addTask_btn.addEventListener('click', async (e) => {
    e.preventDefault();

    const Title = task_input.value;
    const Description = desc_input.value; 
    const Priority = prio_input.value;    
    const DueDate = date_input.value;     

    if (!Title || !Description || !Priority ||!DueDate) {
        const missing = !Title?"Title":!Description?"Description" :!Priority?"Priority" :"Duedate";
        alert(`Hye! ${missing} is missing`);
        return;
    }

    try {
        const response = await fetch('http://localhost:5000/add-task', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                Task_title: Title,
                Description: Description,
                Priority: Priority,
                DueDate: DueDate 
            })
        });

        if (response.ok) {

           renderCard (Title,Description,Priority,DueDate)
    
            task_input.value = '';
            desc_input.value = '';
            prio_input.value=' ';
            date_input.value=' ';
            console.log("Task saved on Server and Dashboard");
        }
    } catch (err) {
        console.error("Connection Error:", err);
        alert("Server check karo, shayad chalu nahi hai!");
    }
});


async function editCard (oldTitle,oldDesc,oldPrio,oldDue) {
    let newTitle=prompt("New Title",oldTitle);
    let newDesc=prompt("New Desc",oldDesc);
    let newPrio=prompt("New Priority",oldPrio);
    let newDate=prompt("New Priority",oldDue);

    newTitle= newTitle||oldTitle;
    newDesc=newDesc||oldDesc;
    newPrio=newPrio||oldPrio;
    newDate=newDate||oldDue;

    const response=await fetch(`http://localhost:5000/update-task/{oldTitle}`,{
        method:'PUT',
        headers: {'content-Type':'applicaton/json'},
        body:json.stringyfy({
            newTitle,
            newDescription:newDesc,
            newPriority:newPrio,
            newDuedate:newDate
        })
    });

    if (response.ok) location.reload();


}
