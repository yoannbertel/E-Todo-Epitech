import { accountServices } from "../services/account.services";

const API_URL = "http://localhost:4000";


let getUserId = async () => {
    const token = accountServices.GetToken("token");
    if (!token) return null;

    const response = await fetch(`${API_URL}/user`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error("Erreur lors de la récupération de l\"utilisateur");
    }

    return response.json();
}


let getAllTodos = async () => {
    const token = accountServices.GetToken("token");


    const response = await fetch(`${API_URL}/user/todos`, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error("Erreur lors de la récupération des todos");
    }

    return response.json();
}


let createTodo = async (todoData) => {
    const token = accountServices.GetToken("token");

    const response = await fetch(`${API_URL}/todos`, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(todoData)
    });

    if (!response.ok) {
        throw new Error("Erreur lors de la création du todo");
    }

    return response.json();
}


let updateTodo = async (todoId, todoData) => {
    const token = accountServices.GetToken("token");

    const response = await fetch(`${API_URL}/todos/${todoId}`, {
        method: "PUT",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify(todoData)
    });

    if (!response.ok) {
        throw new Error("Erreur lors de la modification du todo");
    }

    return response.json();
}


let deleteTodo = async (todoId) => {
    const token = accountServices.GetToken("token");

    const response = await fetch(`${API_URL}/todos/${todoId}`, {
        method: "DELETE",
        headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error("Erreur lors de la suppression du todo");
    }

    return response.json();
}

export const todoServices = {
    getUserId,
    getAllTodos,
    createTodo,
    updateTodo,
    deleteTodo
}