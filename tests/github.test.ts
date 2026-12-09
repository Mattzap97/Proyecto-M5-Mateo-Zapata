/*=======================================================================================================================================================
                                            TESTS DE OPERACIONES DE GITHUB
==========================================================================================================================================================*/
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
    createRepository,
    createIssue,
    listRepositories,
    createCommit,
    listIssues
} from "../src/github/operations.js"


//============================ MOCKS DE OCTOKIT ================================

const mocks = vi.hoisted(() => ({
    createRepository: vi.fn(),
    createIssue: vi.fn(),
    listRepositories: vi.fn(),
    paginate: vi.fn(),
    getRepository: vi.fn(),
    getBranch: vi.fn(),
    getContent: vi.fn(),
    createOrUpdateFile: vi.fn(),
    listIssues: vi.fn()
}));


// Reemplazar el cliente real por uno controlado
vi.mock("../src/github/client.js", () => ({
    octokit: {
        rest: {
            repos: {
                createForAuthenticatedUser: mocks.createRepository,
                listForAuthenticatedUser: mocks.listRepositories,
                get: mocks.getRepository,
                getBranch: mocks.getBranch,
                getContent: mocks.getContent,
                createOrUpdateFileContents: mocks.createOrUpdateFile

            },

            issues: {
                create: mocks.createIssue,
                listForRepo: mocks.listIssues

            }

        },

        paginate: mocks.paginate
    }

}));


//Limpiar mocks antes de cada prueba
beforeEach(() => {
    vi.clearAllMocks();
})



//=================================== CREATE REPOSITORY ========================================

describe("createRepository", () => {

    it("Debe crear un repositorio correctamente", async () => {

        mocks.createRepository.mockResolvedValue({
            data: {
                id: 1,
                name: "mi-repositorio",
                full_name: "Mateo Zapata/mi-repositorio",
                description: "Proyecto de prueba",
                private: false,
                html_url: "https://github.com/Mateo-Zapata/mi-repositorio",
                default_branch: "main",
                updated_at: "2026-12-08T10:00:00Z",
                created_at: "2026-12-08T10:00:00Z"
            }

        });

        const result = await createRepository({
            name: "mi-repositorio",
            description: "Proyecto de prueba"
        });

        expect(result.ok).toBe(true);
        expect(result.data.name).toBe("mi-repositorio");
        expect(mocks.createRepository).toHaveBeenCalledOnce();

    });

});


//================================ CREATE ISSUE =====================================

describe("createIssue", () => {

    it("Debe crear un issue correctamente", async () => {

        mocks.createIssue.mockResolvedValue({
            data: {
                id: 10,
                number: 1,
                title: "Error en login",
                body: "Descripción del problema",
                state: "open",
                html_url: "https://github.com/Mateo-Zapata/mi-repositorio/issues/1",
                user: { login: "Mateo-Zapata" },
                created_at: "2026-12-08T10:00:00Z",
                labels: [{ name: "bug" }]
            }

        });

        const result = await createIssue({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            title: "Error en login",
            body: "Descripción del problema"
        });

        expect(result.ok).toBe(true);
        expect(result.data.title).toBe("Error en login");
        expect(mocks.createIssue).toHaveBeenCalledOnce();

    });

});



//========================================= LIST REPOSITORIES ==============================================

describe("listRepositories", () => {

    it("Debe devolver los repositorios del usuario", async () => {

        mocks.paginate.mockResolvedValue([
            {
                id: 1,
                name: "mi-repositorio",
                full_name: "Mateo Zapata/mi-repositorio",
                description: "Proyecto de prueba",
                private: false,
                html_url: "https://github.com/Mateo-Zapata/mi-repositorio",
                default_branch: "main",
                updated_at: "2026-12-08T10:00:00Z",
                created_at: "2026-12-08T10:00:00Z"

            }

        ]);

        const result = await listRepositories({});



        expect(result.ok).toBe(true);
        expect(result.meta.total).toBe(1);
        expect(result.data[0].name).toBe("mi-repositorio");

    });

});


//============================ CREATE COMMIT ====================================

describe("createCommit", () => {

    it("Debe crear un commit cuando el archivo no existe", async () => {

        mocks.getRepository.mockResolvedValue({
            data: {
                default_branch: null,
                size: 0
            }
        });

        mocks.getBranch.mockResolvedValue({
            data: {}
        });

        //simulación que el archivo todavía no existe
        mocks.getContent.mockRejectedValue({
            status: 404,
            message: "Not found"
        });

        mocks.createOrUpdateFile.mockResolvedValue({
            data: {
                commit: {
                    sha: "initial123",
                    html_url: "https://github.com/Mateo-Zapata/mi-repositorio/commit/initial123",
                    message: "feat: primer archivo"
                }
            }

        });

        const result = await createCommit({
            owner: "Mattzap97",
            repo: "mi-repositorio",
            path: "README.md",
            message: "feat: primer archivo",
            content: "# Mi repositorio",
            branch: "main"
        });

        expect(result.ok).toBe(true);
        expect(result.data.branch).toBe("main");
        expect(result.meta.operation).toBe("created");

        expect(mocks.getBranch).not.toHaveBeenCalled();
        expect(mocks.getContent).not.toHaveBeenCalled();

        expect(mocks.createOrUpdateFile).toHaveBeenCalledOnce();

    });

});


//================================== LIST ISSUES =======================================

describe("listIssues", () => {

    it("Debe devolver únicamente los issues abiertos", async () => {

        mocks.listIssues.mockResolvedValue({
            data: [

                {
                    id: 10,
                    number: 1,
                    title: "Error en login",
                    body: "Descripción",
                    state: "open",
                    html_url: "https://github.com/Mateo-Zapata/mi-repositorio/issues/1",
                    user: { login: "Mateo-Zapata" },
                    created_at: "2026-12-08T10:00:00Z",
                    labels: [{ name: "bug" }]
                },
                {
                    id: 11,
                    number: 2,
                    title: "Pull request",
                    body: "prueba",
                    state: "open",
                    html_url: "https://github.com/Mateo-Zapata/mi-repositorio/pull/2",
                    user: { login: "Mateo-Zapata" },
                    created_at: "2026-12-08T10:00:00Z",
                    labels: [],
                    pull_request: {}
                }

            ]

        });

        const result = await listIssues({
            owner: "Mateo-Zapata",
            repo: "mi-repositorio",
            perPage: 30
        });

        expect(result.ok).toBe(true);
        expect(result.meta.total).toBe(1);
        expect(result.data[0].title).toBe("Error en login")

    });

});
