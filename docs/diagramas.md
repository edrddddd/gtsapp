# GTS Academy · Diagramas de la etapa III

En GitHub abre este archivo. En VS Code usa la vista previa de Markdown con soporte Mermaid.

## Arquitectura

```mermaid
flowchart TB
 A[Android o iOS] --> B[React Native · Expo Router]
 B --> C[Componentes Poppins · tema del sistema]
 B --> D[Proveedor de sesión y datos]
 D --> E[Supabase JS por HTTPS]
 D --> F[SecureStore del dispositivo]
 E --> G[Auth · correo y PKCE]
 E --> H[PostgREST y RPC participate]
 E --> I[Storage privado · certificados]
 G --> J[Identidad auth.uid]
 J --> K[Políticas RLS]
 H --> K
 I --> K
 K --> L[(PostgreSQL)]
```

El cliente muestra acciones según el perfil. PostgreSQL verifica cada operación. El disparador de alta crea el perfil de estudiante y otro registra avisos al cambiar la inscripción.

## Navegación

```mermaid
flowchart TD
 A[Acceso] --> B[Registro y correo]
 A --> C[Recuperar por enlace]
 B --> D{Sesión}
 C --> D
 A --> D
 D -->|válida| E[Inicio]
 D -->|ausente| A
 E --> F[Cursos]
 E --> G[Mis cursos]
 E --> H[Perfil]
 E --> I[Avisos]
 E -->|admin| J[Administración]
 F --> K[Detalle e inscripción]
 G --> K
 K -->|inscrito| L[Materiales]
 H --> M[Certificados PDF]
 G --> M
 H -->|cerrar sesión| A
 J --> N[Cursos y materiales]
 J --> O[Estudiantes y avisos]
 J --> P[Inscripciones, progreso y certificados]
```

## CRUD de cursos

```mermaid
sequenceDiagram
 actor A as Administrador
 participant M as Aplicación
 participant S as API Supabase
 participant P as PostgreSQL con RLS
 A->>M: Captura los datos y guarda
 M->>S: POST courses
 S->>P: INSERT con identidad autenticada
 P-->>M: ID creado
 M->>S: GET courses
 S-->>M: Cursos visibles
 A->>M: Modifica el precio
 M->>S: PATCH por ID
 S->>P: UPDATE con rol admin
 P-->>M: Registro actualizado
 A->>M: Confirma eliminar
 M->>S: DELETE por ID
 S->>P: Verifica rol y referencias
 alt Sin inscripciones
 P-->>M: ID eliminado
 else Historial existente
 P-->>M: Conflicto de clave foránea
 end
```

Cada escritura verifica la respuesta y actualiza la vista. Una cancelación cambia el estado de la inscripción y conserva el historial.
