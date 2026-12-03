import assert from "node:assert/strict";
import { test } from "node:test";

import Fastify from "fastify";

import apiRoutes from "#src/plugins/api.ts";

test("resource routes and their nested routes are registered once", async (t) => {
	const app = Fastify();
	t.after(() => app.close());
	app.register(apiRoutes, {
		gospelSayings: {
			async list() {
				return [];
			},
			async getByNumber() {
				throw new Error("unused");
			},
		},
		gospelSayingQuestions: {
			async listBySayingNumber() {
				return [];
			},
		},
		prefix: "/api",
		preliminaryQuestions: {
			async list() {
				return [];
			},
		},
		socialTeachingThemes: {
			async list() {
				return [];
			},
			async getById() {
				throw new Error("unused");
			},
		},
		socialTeachingThemeQuestions: {
			async listbyThemeId() {
				return [];
			},
		},
		commandments: {
			async list() {
				return [];
			},
			async getByNumber() {
				throw new Error("unused");
			},
		},
		commandmentQuestions: {
			async listByCommandmentNumber() {
				return [];
			},
		},
		churchPrecepts: {
			async list() {
				return [];
			},
			async getByNumber() {
				throw new Error("unused");
			},
		},
		churchPreceptQuestions: {
			async listByChurchPreceptNumber() {
				return [];
			},
		},
	});

	for (const url of [
		"/api/order-of-penance/preliminary-questions",
		"/api/social-teaching-themes",
		"/api/social-teaching-themes/1/questions",
		"/api/commandments",
		"/api/commandments/1/questions",
		"/api/church-precepts",
		"/api/church-precepts/1/questions",
	]) {
		const response = await app.inject({ method: "GET", url });
		assert.equal(response.statusCode, 200, url);
	}
});
