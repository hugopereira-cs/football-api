import { describe, expect, it } from "vitest";
import {
	badRequest,
	created,
	HttpStatus,
	Messages,
	noContent,
	notFound,
	ok,
} from "../../src/utils/htttp-helper";

describe("HTTP response helpers", () => {
	it("should build a 200 OK response with the provided payload", async () => {
		const payload = [{ id: 1, name: "Real Madrid" }];

		await expect(ok(payload)).resolves.toEqual({
			statusCode: HttpStatus.OK,
			body: payload,
		});
	});

	it("should build a 201 Created response wrapping the message", async () => {
		await expect(created(Messages.PLAYER_CREATED)).resolves.toEqual({
			statusCode: HttpStatus.CREATED,
			body: { message: Messages.PLAYER_CREATED },
		});
	});

	it("should build a 204 No Content response with null body", async () => {
		await expect(noContent()).resolves.toEqual({
			statusCode: HttpStatus.NO_CONTENT,
			body: null,
		});
	});

	it("should build a 400 Bad Request response wrapping the error message", async () => {
		await expect(badRequest(Messages.INVALID_ID)).resolves.toEqual({
			statusCode: HttpStatus.BAD_REQUEST,
			body: { message: Messages.INVALID_ID },
		});
	});

	it("should build a 404 Not Found response wrapping the error message", async () => {
		await expect(notFound(Messages.PLAYER_NOT_FOUND)).resolves.toEqual({
			statusCode: HttpStatus.NOT_FOUND,
			body: { message: Messages.PLAYER_NOT_FOUND },
		});
	});
});
