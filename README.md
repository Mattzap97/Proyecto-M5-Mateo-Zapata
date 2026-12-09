# 🤖 GitHub MCP Server

**Servidor MCP para automatizar operaciones de GitHub mediante inteligencia artificial.**

Desarrollado con Node.js, TypeScript, Model Context Protocol (MCP), Octokit, Zod y Vitest.

## 1. Descripción

GitHub MCP Server permite conectar Antigravity con GitHub mediante el protocolo Model Context Protocol (MCP), facilitando la ejecución de operaciones sobre repositorios utilizando instrucciones en lenguaje natural.

El proyecto implementa cinco herramientas para crear repositorios, gestionar issues, consultar información y realizar commits.

### Funcionalidades

- Creación y consulta de repositorios.
- Creación y listado de issues.
- Creación y actualización de archivos mediante commits.
- Validación de parámetros con Zod.
- Integración con GitHub REST API mediante Octokit.
- Manejo centralizado de errores y reintentos.
- Pruebas unitarias con Vitest.




##  2. Tecnologías utilizadas

<div align="center">

| Tecnología | Función                     |
| ---------- | --------------------------- |
| Node.js    | Entorno de ejecución.       |
| TypeScript | Tipado estático.            |
| MCP SDK    | Comunicación mediante MCP.  |
| Octokit    | Integración con GitHub API. |
| Zod        | Validación de datos.        |
| dotenv     | Variables de entorno.       |
| Vitest     | Pruebas unitarias.          |

</div>




## 3. 📐 Arquitectura

El sistema utiliza tres componentes principales:

- **Host:** Antigravity gestiona la conexión con el servidor.
- **Client:** el LLM interpreta las solicitudes y selecciona las herramientas.
- **Server:** el MCP Server valida y ejecuta las operaciones sobre GitHub.

### Diagrama de arquitectura

```mermaid
flowchart TD
    A["Usuario"]
    B["Antigravity - Host"]
    C["LLM - Client"]
    D["MCP Server"]
    E["Validación Zod"]
    F["GitHub Tools"]
    G["Octokit"]
    H["GitHub REST API"]

    A --> B
    B <--> C
    C <--> D
    D --> F
    F --> E
    E --> G
    G <--> H
```



## 4. 📂 Estructura del proyecto

```text
proyecto-m5-mateo-zapata/
│
├── src/
│   ├── config/
│   │   └── env.ts
│   │
│   ├── errors/
│   │   └── index.ts
│   │
│   ├── github/
│   │   ├── client.ts
│   │   ├── operations.ts
│   │   └── errors.ts
│   │
│   ├── schemas/
│   │   └── schemas.ts
│   │
│   ├── tools/
│   │   ├── create-commit.ts
│   │   ├── create-issue.ts
│   │   ├── create-repository.ts
│   │   ├── list-issues.ts
│   │   ├── list-repositories.ts
│   │   └── index.ts
│   │
│   ├── utils/
│   │   ├── logging.ts
│   │   ├── retry.ts
│   │   ├── server.ts
│   │   └── types.ts
│   │   
│   │
│   └── index.ts
│
├── tests/
│   ├── tools.test.ts
│   ├── github.test.ts
│   └── errors.test.ts
│
├── .env
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
├── package-lock.json
├── tsconfig.json
├── vitest.config.ts
└── README.md
```




## 5.✋🏻 Requisitos e instalación

### Requisitos previos

- Node.js 20 o superior.
- npm.
- Cuenta de GitHub.
- Antigravity IDE.
- GitHub Personal Access Token.



### Instalación

**1. Clonar el repositorio:**

```bash
git clone https://github.com/Mattzap97/Proyecto-M5-Mateo-Zapata.git
```

**2. Acceder a la carpeta del proyecto:**

```bash
cd Proyecto-M5-Mateo-Zapata
```

**3. Instalar las dependencias:**

```bash
npm install
```

**4. Compilar el proyecto:**

```bash
npm run build
```




## 6. ⚙ Configuración de GitHub

### Obtener Personal Access Token

1. Iniciar sesión en GitHub.
2. Acceder a Settings.
3. Entrar en Developer settings.
4. Seleccionar Personal access tokens.
5. Generar un token y configurar sus permisos.

**Permisos necesarios:**

Para un token clásico:

- `repo`: acceso a repositorios, contenidos e issues.

Para un fine-grained token, configurar acceso de lectura a metadatos y permisos de lectura/escritura sobre contenidos e issues de los repositorios seleccionados.

### Variables de entorno

Crear un archivo `.env` tomando como referencia `.env.example`.

```env
GITHUB_TOKEN=tu_personal_access_token
GITHUB_USERNAME=tu_usuario_github
GITHUB_TEST_REPO=tu_repositorio_de_prueba
```

No incluir valores reales del token en el repositorio.




## 7. 📌 Configuración en Antigravity

1. Abrir Antigravity IDE.
2. Acceder a MCP Servers.
3. Seleccionar Manage MCP Servers.
4. Abrir View raw config.
5. Incorporar la siguiente configuración:

```json
{
  "mcpServers": {
    "github-mcp-server": {
      "command": "node",
      "args": [
        "C:\\ruta\\al\\proyecto\\dist\\index.js"
      ],
      "cwd": "C:\\ruta\\al\\proyecto"
    }
  }
}
```

Reemplazar las rutas por la ubicación real del proyecto.

Guardar los cambios, actualizar los servidores MCP y verificar que aparezcan las cinco herramientas disponibles.

La comunicación entre Antigravity y el servidor se realiza mediante STDIO.




## 8. 🔧 Herramientas disponibles

### 8.1 create_repository

**Descripción:** crea un repositorio en la cuenta autenticada de GitHub.

<div align="center">

| Parámetro     | Tipo   | Descripción                  |
| ------------- | ------ | ---------------------------- |
| `name`        | string | Nombre del repositorio.      |
| `description` | string | Descripción del repositorio. |

</div>

**Ejemplo de prompt:**

> Crea un repositorio llamado mcp-proyecto-prueba con la descripción "Proyecto de integración MCP con GitHub".

### 8.2 list_repositories

**Descripción:** lista los repositorios de la cuenta autenticada, utilizando paginación.

No requiere parámetros.

**Ejemplo de prompt:**

> Lista mis repositorios de GitHub y muestra su nombre, descripción, visibilidad y rama predeterminada.

### 8.3 create_issue

**Descripción:** crea una issue en un repositorio existente.

<div align="center">

| Parámetro | Tipo   | Descripción                  |
| --------- | ------ | ---------------------------- |
| `owner`   | string | Propietario del repositorio. |
| `repo`    | string | Nombre del repositorio.      |
| `title`   | string | Título de la issue.          |
| `body`    | string | Descripción de la issue.     |

</div>


**Ejemplo de prompt:**

> Crea una issue en mcp-proyecto-prueba con el título "Error de autenticación" y describe que debemos revisar la validación del token.

### 8.4 list_issues

**Descripción:** consulta las issues abiertas de un repositorio, excluyendo los pull requests.

<div align="center">

| Parámetro | Tipo   | Descripción                    |
| --------- | ------ | ------------------------------ |
| `owner`   | string | Propietario del repositorio.   |
| `repo`    | string | Nombre del repositorio.        |
| `perPage` | number | Cantidad máxima de resultados. |

</div>


**Ejemplo de prompt:**

> Lista las 10 issues abiertas de mcp-proyecto-prueba y muestra su número, título y URL.

### 8.5 create_commit

**Descripción:** crea un archivo nuevo o actualiza uno existente mediante un commit.

<div align="center">

| Parámetro | Tipo   | Descripción                  |
| --------- | ------ | ---------------------------- |
| `owner`   | string | Propietario del repositorio. |
| `repo`    | string | Nombre del repositorio.      |
| `path`    | string | Ruta del archivo.            |
| `message` | string | Mensaje del commit.          |
| `content` | string | Contenido del archivo.       |
| `branch`  | string | Rama de destino (opcional).  |

</div>



**Ejemplo de prompt:**

> Crea un archivo src/index.ts en mcp-proyecto-prueba con el contenido console.log("Hola GitHub") y utiliza el mensaje feat: agregar archivo inicial.

La herramienta permite crear archivos, actualizar su contenido y realizar el primer commit en repositorios vacíos.




## 9. ⚙ Manejo de errores

El servidor implementa una gestión centralizada de errores mediante categorías específicas:

| Código                 | Descripción                      |
| ---------------------- | -------------------------------- |
| `VALIDATION_ERROR`     | Parámetros inválidos.            |
| `AUTHENTICATION_ERROR` | Problemas de autenticación.      |
| `PERMISSION_ERROR`     | Permisos insuficientes.          |
| `NOT_FOUND`            | Recurso inexistente.             |
| `RATE_LIMIT_EXCEEDED`  | Límite de solicitudes alcanzado. |
| `GITHUB_API_ERROR`     | Error de GitHub API.             |
| `NETWORK_ERROR`        | Problemas de conexión.           |
| `INTERNAL_ERROR`       | Error interno.                   |

También incorpora retry logic con exponential backoff para gestionar errores transitorios y limitar reintentos innecesarios.



## 10. 🧪 Testing

El proyecto utiliza **Vitest** para ejecutar pruebas unitarias y mocks para simular dependencias externas, evitando llamadas reales a GitHub API durante los tests.

Las pruebas se organizan en tres archivos:

| **Archivo** | **Descripción** |
|---|---|
| `tools.test.ts` | Comprueba la validación de los esquemas de entrada mediante Zod. Verifica que los datos válidos sean aceptados y que los parámetros incorrectos, incompletos o fuera de las restricciones sean rechazados. |
| `github.test.ts` | Verifica el funcionamiento de las cinco operaciones de GitHub mediante mocks de Octokit. Simula respuestas de la API para comprobar la creación de repositorios, gestión de issues, consulta de repositorios y creación de commits, sin realizar solicitudes reales. |
| `errors.test.ts` | Comprueba la clasificación y transformación de errores. Verifica que los errores personalizados, las respuestas de GitHub y los errores de validación se conviertan en mensajes comprensibles y estructurados para el usuario. |

### Ejecutar las pruebas

```bash
npm run test
```

### Compilar el proyecto

```bash
npm run build
```

### Debug con MCP Inspector

```bash
npm run inspector
```

Permite iniciar MCP Inspector para inspeccionar el servidor, consultar las herramientas registradas y ejecutar pruebas manuales de sus operaciones mediante la comunicación MCP.




## 11. 📃 Licencia

Este proyecto se distribuye bajo la licencia **MIT**. Consulta el archivo [`LICENSE`](./LICENSE) incluido en la raíz del repositorio para conocer sus condiciones de uso, modificación y distribución.




## 12. © Autor

**Desarrollado por:** Mateo Zapata.

**Proyecto Integrador 5 — Especialización Backend**

Henry | Full Stack Development.

Desarrollado con fines educativos como experiencia práctica en integración de APIs, servidores MCP, automatización e inteligencia artificial.
