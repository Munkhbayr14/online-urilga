import { createOrder } from "@/lib/server/orders";
import { errorResponse, noStore } from "@/lib/server/respond";

/** Start checkout: store the host's invitation and issue a QPay invoice. */
export async function POST(request: Request) {
  try {
    return Response.json(await createOrder(request), { status: 201, headers: noStore });
  } catch (error) {
    return errorResponse(error);
  }
}
