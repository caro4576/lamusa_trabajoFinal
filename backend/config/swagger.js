import swaggerJsdoc from "swagger-jsdoc";

// Configuración de la documentación de la API
const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "La Musa Backend API",
      version: "1.0.0",
      description: "API REST administrativa - Proyecto Final UNTREF",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Servidor de desarrollo local",
      },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "__Host-LaMusaAdmin",
          description: "JWT almacenado en una cookie HTTPOnly",
        },
      },
    },
  },
  apis: ["./routes/*.js"],
};

// Genera la especificación OpenAPI
const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
