const repository = require("../repositories/taskRepository");

let contador = 0;

function gerarId() {
    contador += 1;
    return Date.now() * 1000 + contador;
}

function addTask(title) {

    if (!title) {
        throw new Error("Titulo obrigatorio");
    }

    if (typeof title !== 'string') {
        throw new Error("Titulo deve ser uma string");
    }

    if (title.length < 3) {
        throw new Error("Titulo muito curto");
    }

    if (title.length > 100) {
        throw new Error("Titulo muito longo");
    }

    const task = {
        id: gerarId(),
        title
    };

    repository.save(task);

    return task;
}

function getTasks() {
    return repository.findAll();
}

function deleteTask(id) {
    const tasks = repository.findAll();
    const taskExists = tasks.some((task) => task.id === id);

    if (!taskExists) {
        throw new Error("Tarefa nao encontrada");
    }

    repository.delete(id);
}

module.exports = {
    addTask,
    getTasks,
    deleteTask
};