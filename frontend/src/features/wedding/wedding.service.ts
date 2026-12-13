import { api } from "../../services/api";

import type {
    Wedding,
    WeddingResponse,
    UpdateWeddingInput,
} from "./wedding.types";


export async function getWedding(): Promise<Wedding> {

    const response = await api.get<WeddingResponse>(
        "/wedding"
    );

    return response.data.data;
}


export async function updateWedding(
    data: UpdateWeddingInput
): Promise<Wedding> {

    const response = await api.patch<WeddingResponse>(
        "/wedding",
        data
    );

    return response.data.data;
}