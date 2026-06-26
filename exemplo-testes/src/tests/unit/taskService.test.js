jest.mock("../../repositories/taskRepository", () => ({
    save: jest.fn(),
    findAll: jest.fn(),
    delete: jest.fn(),
}));

const repository = require("../../repositories/taskRepository");
const taskService = require("../../services/taskService");

describe("Task Service - addTask", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // 1. addTask("Estudar") retorna objeto com id e title
    test("deve retornar um objeto com id e title ao criar uma tarefa valida", () => {
        const task = taskService.addTask("Estudar");

        expect(task).toHaveProperty("id");
        expect(task).toHaveProperty("title", "Estudar");
    });

    // 2. string vazia lanca "Titulo obrigatorio"
    test("deve lancar erro 'Titulo obrigatorio' quando title for string vazia", () => {
        expect(() => {
            taskService.addTask("");
        }).toThrow("Titulo obrigatorio");
    });

    // 3. title numerico lanca erro
    test("deve lancar erro quando title for um numero", () => {
        expect(() => {
            taskService.addTask(42);
        }).toThrow();
    });

    // 4. repository.save chamado exatamente uma vez
    test("deve chamar repository.save exatamente uma vez ao criar tarefa valida", () => {
        taskService.addTask("Estudar");

        expect(repository.save).toHaveBeenCalledTimes(1);
    });

    // 6. TDD: titulo com menos de 3 caracteres deve lancar "Titulo muito curto"
    // Este teste é escrito ANTES da validação existir no service.
    test("deve lancar erro 'Titulo muito curto' quando title tiver menos de 3 caracteres", () => {
        expect(() => {
            taskService.addTask("ab");
        }).toThrow("Titulo muito curto");

        expect(repository.save).not.toHaveBeenCalled();
    });

    // 7. titulo com mais de 100 caracteres deve lancar "Titulo muito longo"
    test("deve lancar erro 'Titulo muito longo' quando title tiver mais de 100 caracteres", () => {
        const tituloLongo = "a".repeat(101);

        expect(() => {
            taskService.addTask(tituloLongo);
        }).toThrow("Titulo muito longo");

        expect(repository.save).not.toHaveBeenCalled();
    });

    // 9. test.each para multiplos valores invalidos de title
    test.each([
        ["null", null],
        ["undefined", undefined],
        ["numero", 42],
        ["array", ["Estudar"]],
        ["objeto", { title: "Estudar" }],
    ])("deve lancar erro quando title for %s (%p)", (_descricao, valorInvalido) => {
        expect(() => {
            taskService.addTask(valorInvalido);
        }).toThrow();

        expect(repository.save).not.toHaveBeenCalled();
    });

    // 10. o id gerado deve ser unico entre duas chamadas consecutivas
    test("deve gerar ids unicos entre duas chamadas consecutivas de addTask", () => {
        const tarefa1 = taskService.addTask("Estudar");
        const tarefa2 = taskService.addTask("Estudar novamente");

        expect(tarefa1.id).not.toBe(tarefa2.id);
    });
});

describe("Task Service - getTasks", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // 5. getTasks retorna o que repository.findAll retorna
    test("deve retornar o valor que repository.findAll retorna", () => {
        const tarefasMockadas = [
            { id: 1, title: "Tarefa 1" },
            { id: 2, title: "Tarefa 2" },
        ];

        repository.findAll.mockReturnValue(tarefasMockadas);

        const tarefas = taskService.getTasks();

        expect(tarefas).toBe(tarefasMockadas);
        expect(repository.findAll).toHaveBeenCalledTimes(1);
    });
});

describe("Task Service - deleteTask", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // 8a. repository.delete deve ser chamado com o id correto
    test("deve chamar repository.delete com o id correto quando o id existe", () => {
        repository.findAll.mockReturnValue([
            { id: 1, title: "Tarefa 1" },
            { id: 2, title: "Tarefa 2" },
        ]);

        taskService.deleteTask(2);

        expect(repository.delete).toHaveBeenCalledTimes(1);
        expect(repository.delete).toHaveBeenCalledWith(2);
    });

    // 8b. deve lancar erro quando o id nao existe
    test("deve lancar erro quando o id nao existe", () => {
        repository.findAll.mockReturnValue([
            { id: 1, title: "Tarefa 1" },
        ]);

        expect(() => {
            taskService.deleteTask(999);
        }).toThrow();

        expect(repository.delete).not.toHaveBeenCalled();
    });
});
