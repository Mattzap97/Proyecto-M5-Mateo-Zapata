/*=======================================================================================================================================================
                                            TESTS DE OPERACIONES DE GITHUB
==========================================================================================================================================================*/
import { beforeEach, describe, expect, it, vi} from "vitest";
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
                listForRepo: mocks. listIssues

            }

        },

        paginate: mocks.paginate
    }

}));


//Limpiar mocks antes de cada prueba
beforeEach(() => {
    vi.clearAllMocks();
})