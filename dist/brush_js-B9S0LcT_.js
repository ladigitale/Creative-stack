// src/addons/splat-train/vendor/brush_js.js
var e = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, S.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_brushapp_free(e, 0);
	}
	initExisting(e, t, n) {
		let r = Z.brushapp_initExisting(this.__wbg_ptr, e, t, n);
		if (r[1]) throw K(r[0]);
	}
	init() {
		return Z.brushapp_init(this.__wbg_ptr);
	}
	constructor() {
		let e = Z.brushapp_new();
		return this.__wbg_ptr = e, S.register(this, this.__wbg_ptr, this), this;
	}
	startTrainingFromDirectory(e, t) {
		let n = Z.brushapp_startTrainingFromDirectory(this.__wbg_ptr, e, t);
		return c.__wrap(n);
	}
	startTrainingFromUrl(e, t) {
		let n = G(e, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), r = X, i = Z.brushapp_startTrainingFromUrl(this.__wbg_ptr, n, r, t);
		return c.__wrap(i);
	}
};
Symbol.dispose && (e.prototype[Symbol.dispose] = e.prototype.free);
var t = class e {
	static __wrap(t) {
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, C.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, C.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_brushmessage_free(e, 0);
	}
	get elapsedMs() {
		let e = Z.brushmessage_elapsedMs(this.__wbg_ptr);
		return e[0] === 0 ? void 0 : e[1];
	}
	get evalViews() {
		let e = Z.brushmessage_evalViews(this.__wbg_ptr);
		return e === 2 ** 53 - 1 ? void 0 : e;
	}
	get iter() {
		let e = Z.brushmessage_iter(this.__wbg_ptr);
		return e === 2 ** 53 - 1 ? void 0 : e;
	}
	get kind() {
		return Z.brushmessage_kind(this.__wbg_ptr);
	}
	get name() {
		let e = Z.brushmessage_name(this.__wbg_ptr), t;
		return e[0] !== 0 && (t = L(e[0], e[1]), Z.__wbindgen_free_command_export(e[0], e[1] * 1, 1)), t;
	}
	get numSplats() {
		let e = Z.brushmessage_numSplats(this.__wbg_ptr);
		return e === 2 ** 53 - 1 ? void 0 : e;
	}
	get psnr() {
		let e = Z.brushmessage_psnr(this.__wbg_ptr);
		return e === 2 ** 53 - 1 ? void 0 : e;
	}
	get shDegree() {
		let e = Z.brushmessage_shDegree(this.__wbg_ptr);
		return e === 2 ** 53 - 1 ? void 0 : e;
	}
	get ssim() {
		let e = Z.brushmessage_ssim(this.__wbg_ptr);
		return e === 2 ** 53 - 1 ? void 0 : e;
	}
	get text() {
		let e = Z.brushmessage_text(this.__wbg_ptr), t;
		return e[0] !== 0 && (t = L(e[0], e[1]), Z.__wbindgen_free_command_export(e[0], e[1] * 1, 1)), t;
	}
	get trainViews() {
		let e = Z.brushmessage_trainViews(this.__wbg_ptr);
		return e === 2 ** 53 - 1 ? void 0 : e;
	}
};
Symbol.dispose && (t.prototype[Symbol.dispose] = t.prototype.free);
var n = Object.freeze({
	NewProcess: 0,
	0: "NewProcess",
	StartLoading: 1,
	1: "StartLoading",
	SplatsUpdated: 2,
	2: "SplatsUpdated",
	DatasetLoaded: 3,
	3: "DatasetLoaded",
	TrainStep: 4,
	4: "TrainStep",
	RefineStep: 5,
	5: "RefineStep",
	EvalResult: 6,
	6: "EvalResult",
	DoneTraining: 7,
	7: "DoneTraining",
	DoneLoading: 8,
	8: "DoneLoading",
	Warning: 9,
	9: "Warning"
}), r = class e {
	static __wrap(t) {
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, w.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, w.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_brushsplatbuffers_free(e, 0);
	}
	get rawOpacities() {
		return Z.brushsplatbuffers_rawOpacities(this.__wbg_ptr);
	}
	get shCoeffs() {
		return Z.brushsplatbuffers_shCoeffs(this.__wbg_ptr);
	}
	get transforms() {
		return Z.brushsplatbuffers_transforms(this.__wbg_ptr);
	}
};
Symbol.dispose && (r.prototype[Symbol.dispose] = r.prototype.free);
var i = class e {
	static __wrap(t) {
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, T.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, T.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_brushsplats_free(e, 0);
	}
	buffers() {
		let e = Z.brushsplats_buffers(this.__wbg_ptr);
		return e === 0 ? void 0 : r.__wrap(e);
	}
	exportPly() {
		return Z.brushsplats_exportPly(this.__wbg_ptr);
	}
	get numSplats() {
		return Z.brushsplats_numSplats(this.__wbg_ptr) >>> 0;
	}
	get shDegree() {
		return Z.brushsplats_shDegree(this.__wbg_ptr) >>> 0;
	}
};
Symbol.dispose && (i.prototype[Symbol.dispose] = i.prototype.free);
var a = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, de.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_intounderlyingbytesource_free(e, 0);
	}
	get autoAllocateChunkSize() {
		return Z.intounderlyingbytesource_autoAllocateChunkSize(this.__wbg_ptr) >>> 0;
	}
	cancel() {
		let e = this.__destroy_into_raw();
		Z.intounderlyingbytesource_cancel(e);
	}
	pull(e) {
		return Z.intounderlyingbytesource_pull(this.__wbg_ptr, e);
	}
	start(e) {
		Z.intounderlyingbytesource_start(this.__wbg_ptr, e);
	}
	get type() {
		return x[Z.intounderlyingbytesource_type(this.__wbg_ptr)];
	}
};
Symbol.dispose && (a.prototype[Symbol.dispose] = a.prototype.free);
var o = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, fe.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_intounderlyingsink_free(e, 0);
	}
	abort(e) {
		let t = this.__destroy_into_raw();
		return Z.intounderlyingsink_abort(t, e);
	}
	close() {
		let e = this.__destroy_into_raw();
		return Z.intounderlyingsink_close(e);
	}
	write(e) {
		return Z.intounderlyingsink_write(this.__wbg_ptr, e);
	}
};
Symbol.dispose && (o.prototype[Symbol.dispose] = o.prototype.free);
var s = class {
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, E.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_intounderlyingsource_free(e, 0);
	}
	cancel() {
		let e = this.__destroy_into_raw();
		Z.intounderlyingsource_cancel(e);
	}
	pull(e) {
		return Z.intounderlyingsource_pull(this.__wbg_ptr, e);
	}
};
Symbol.dispose && (s.prototype[Symbol.dispose] = s.prototype.free);
var c = class e {
	static __wrap(t) {
		let n = Object.create(e.prototype);
		return n.__wbg_ptr = t, D.register(n, n.__wbg_ptr, n), n;
	}
	__destroy_into_raw() {
		let e = this.__wbg_ptr;
		return this.__wbg_ptr = 0, D.unregister(this), e;
	}
	free() {
		let e = this.__destroy_into_raw();
		Z.__wbg_training_free(e, 0);
	}
	currentSplats() {
		let e = Z.training_currentSplats(this.__wbg_ptr);
		return e === 0 ? void 0 : i.__wrap(e);
	}
	trainSteps(e) {
		return Z.training_trainSteps(this.__wbg_ptr, e);
	}
};
Symbol.dispose && (c.prototype[Symbol.dispose] = c.prototype.free);
function l() {
	return {
		__proto__: null,
		"./brush_js_bg.js": {
			__proto__: null,
			__wbg_Error_208446807d0d1e30: function(e, t) {
				return Error(L(e, t));
			},
			__wbg_String_8564e559799eccda: function(e, t) {
				let n = G(String(t), Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), r = X;
				I().setInt32((e >>> 0) + 4, r, !0), I().setInt32((e >>> 0) + 0, n, !0);
			},
			__wbg_Window_2805651c516cb7aa: function(e) {
				return e.Window;
			},
			__wbg_WorkerGlobalScope_174390815d0a4893: function(e) {
				return e.WorkerGlobalScope;
			},
			__wbg___wbindgen_bigint_get_as_i64_11da4b52cd0aedef: function(e, t) {
				let n = t, r = typeof n == "bigint" ? n : void 0;
				I().setBigInt64((e >>> 0) + 8, U(r) ? BigInt(0) : r, !0), I().setInt32((e >>> 0) + 0, !U(r), !0);
			},
			__wbg___wbindgen_boolean_get_4f1baf9a00be3c74: function(e) {
				let t = e, n = typeof t == "boolean" ? t : void 0;
				return U(n) ? 16777215 : +!!n;
			},
			__wbg___wbindgen_debug_string_f249a2a76caa9a55: function(e, t) {
				let n = G(A(t), Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), r = X;
				I().setInt32((e >>> 0) + 4, r, !0), I().setInt32((e >>> 0) + 0, n, !0);
			},
			__wbg___wbindgen_in_3f58a9d3b3a7eed2: function(e, t) {
				return e in t;
			},
			__wbg___wbindgen_is_bigint_5fa10641e039d3ef: function(e) {
				return typeof e == "bigint";
			},
			__wbg___wbindgen_is_function_741ff2bb612836f5: function(e) {
				return typeof e == "function";
			},
			__wbg___wbindgen_is_null_c22311b1cc228e3a: function(e) {
				return e === null;
			},
			__wbg___wbindgen_is_object_8b968c3ab8e96595: function(e) {
				let t = e;
				return typeof t == "object" && !!t;
			},
			__wbg___wbindgen_is_string_fc456fee5d3317de: function(e) {
				return typeof e == "string";
			},
			__wbg___wbindgen_is_undefined_be5b34249ff1fc15: function(e) {
				return e === void 0;
			},
			__wbg___wbindgen_jsval_eq_38d7bfbe4cc84039: function(e, t) {
				return e === t;
			},
			__wbg___wbindgen_jsval_loose_eq_b2f214e2e4b30e36: function(e, t) {
				return e == t;
			},
			__wbg___wbindgen_number_get_934b640d0889af78: function(e, t) {
				let n = t, r = typeof n == "number" ? n : void 0;
				I().setFloat64((e >>> 0) + 8, U(r) ? 0 : r, !0), I().setInt32((e >>> 0) + 0, !U(r), !0);
			},
			__wbg___wbindgen_string_get_7ce8eee7fd327545: function(e, t) {
				let n = t, r = typeof n == "string" ? n : void 0;
				var i = U(r) ? 0 : G(r, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), a = X;
				I().setInt32((e >>> 0) + 4, a, !0), I().setInt32((e >>> 0) + 0, i, !0);
			},
			__wbg___wbindgen_throw_4c88d8bf264fd984: function(e, t) {
				throw Error(L(e, t));
			},
			__wbg__wbg_cb_unref_09736879a3f67559: function(e) {
				e._wbg_cb_unref();
			},
			__wbg_adapterInfo_2a0efcee966b3fd5: function(e) {
				return e.adapterInfo;
			},
			__wbg_beginComputePass_b9a325184985e6ff: function(e, t) {
				return e.beginComputePass(t);
			},
			__wbg_body_0da01a9a056907d8: function(e) {
				let t = e.body;
				return U(t) ? 0 : O(t);
			},
			__wbg_brushmessage_new: function(e) {
				return t.__wrap(e);
			},
			__wbg_buffer_aca05a93c046db1a: function(e) {
				return e.buffer;
			},
			__wbg_byobRequest_18280c78e462544c: function(e) {
				let t = e.byobRequest;
				return U(t) ? 0 : O(t);
			},
			__wbg_byteLength_c5f3c188d5252e5b: function(e) {
				return e.byteLength;
			},
			__wbg_byteOffset_63cdc7b38f33a45e: function(e) {
				return e.byteOffset;
			},
			__wbg_call_40b008ba32f73991: function() {
				return H(function(e, t) {
					return e.call(t);
				}, arguments);
			},
			__wbg_call_a410eb4b59ed5965: function() {
				return H(function(e, t, n) {
					return e.call(t, n);
				}, arguments);
			},
			__wbg_cancel_8d37db054fa37d22: function(e) {
				return e.cancel();
			},
			__wbg_cancel_b195250778e9d8e7: function(e) {
				return e.cancel();
			},
			__wbg_catch_fd4c7ea14fde9d83: function(e, t) {
				return e.catch(t);
			},
			__wbg_click_c6eff13daacf9806: function(e) {
				e.click();
			},
			__wbg_close_294d3f727cb7a844: function() {
				return H(function(e) {
					e.close();
				}, arguments);
			},
			__wbg_close_bf94aa7e38b9a94b: function() {
				return H(function(e) {
					e.close();
				}, arguments);
			},
			__wbg_configure_8e04ab1a867d31e1: function() {
				return H(function(e, t) {
					e.configure(t);
				}, arguments);
			},
			__wbg_constructor_76ad3e2c50d259de: function(e) {
				return e.constructor;
			},
			__wbg_copyBufferToBuffer_0c93ff5b22a585e9: function() {
				return H(function(e, t, n, r, i, a) {
					e.copyBufferToBuffer(t, n, r, i, a);
				}, arguments);
			},
			__wbg_copyBufferToBuffer_d04fe4341d6e0f6a: function() {
				return H(function(e, t, n, r, i) {
					e.copyBufferToBuffer(t, n, r, i);
				}, arguments);
			},
			__wbg_createBindGroupLayout_5699617270d84042: function() {
				return H(function(e, t) {
					return e.createBindGroupLayout(t);
				}, arguments);
			},
			__wbg_createBindGroup_f539b26ca341308f: function(e, t) {
				return e.createBindGroup(t);
			},
			__wbg_createBuffer_b8c5b520d2c822b8: function() {
				return H(function(e, t) {
					return e.createBuffer(t);
				}, arguments);
			},
			__wbg_createCommandEncoder_3352d1ffc36c6fc0: function(e, t) {
				return e.createCommandEncoder(t);
			},
			__wbg_createComputePipeline_224fa2618d9948a0: function(e, t) {
				return e.createComputePipeline(t);
			},
			__wbg_createElement_de4a31ed2fb252be: function() {
				return H(function(e, t, n) {
					return e.createElement(L(t, n));
				}, arguments);
			},
			__wbg_createPipelineLayout_6eab52c327118937: function(e, t) {
				return e.createPipelineLayout(t);
			},
			__wbg_createQuerySet_4a3a1eb942cab7ca: function() {
				return H(function(e, t) {
					return e.createQuerySet(t);
				}, arguments);
			},
			__wbg_createShaderModule_cefa51336cb288ae: function(e, t) {
				return e.createShaderModule(t);
			},
			__wbg_crypto_23f565a907d30078: function(e) {
				return e.crypto;
			},
			__wbg_description_7a568e202a00293f: function(e, t) {
				let n = t.description, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
				I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
			},
			__wbg_dispatchWorkgroupsIndirect_efe17f2da3a39a3f: function(e, t, n) {
				e.dispatchWorkgroupsIndirect(t, n);
			},
			__wbg_dispatchWorkgroups_56b943172790add0: function(e, t, n, r) {
				e.dispatchWorkgroups(t >>> 0, n >>> 0, r >>> 0);
			},
			__wbg_document_3b5c3071b43e97ee: function(e) {
				let t = e.document;
				return U(t) ? 0 : O(t);
			},
			__wbg_done_57e08d0be6e30c02: function(e) {
				return e.done;
			},
			__wbg_end_82fd0c12ba185009: function(e) {
				e.end();
			},
			__wbg_enqueue_c11626eae1c54509: function() {
				return H(function(e, t) {
					e.enqueue(t);
				}, arguments);
			},
			__wbg_entries_7bb1459bd9b5c2b9: function(e) {
				return Object.entries(e);
			},
			__wbg_error_4e2c22b7e3952509: function(e) {
				return e.error;
			},
			__wbg_error_757e9472f8410341: function(e, t) {
				let n, r;
				try {
					n = e, r = t, console.error(L(e, t));
				} finally {
					Z.__wbindgen_free_command_export(n, r, 1);
				}
			},
			__wbg_features_d5d767fa7757f783: function(e) {
				return e.features;
			},
			__wbg_fetch_858ffa201963e190: function(e, t) {
				return e.fetch(t);
			},
			__wbg_files_d7e65f35a3acc89f: function(e) {
				let t = e.files;
				return U(t) ? 0 : O(t);
			},
			__wbg_finish_09ec094c10f41e7b: function(e) {
				return e.finish();
			},
			__wbg_finish_ec1c191f66a895b1: function(e, t) {
				return e.finish(t);
			},
			__wbg_getBindGroupLayout_349f9101ad6d4d76: function(e, t) {
				return e.getBindGroupLayout(t >>> 0);
			},
			__wbg_getContext_1938edb9a972f63d: function() {
				return H(function(e, t, n) {
					let r = e.getContext(L(t, n));
					return U(r) ? 0 : O(r);
				}, arguments);
			},
			__wbg_getDirectoryHandle_9141f777b5bf40ff: function(e, t, n) {
				return e.getDirectoryHandle(L(t, n));
			},
			__wbg_getFileHandle_d551aa420ea57cd0: function(e, t, n) {
				return e.getFileHandle(L(t, n));
			},
			__wbg_getFile_ebc6243a91493807: function(e) {
				return e.getFile();
			},
			__wbg_getMappedRange_28e816a763520e01: function() {
				return H(function(e, t, n) {
					return e.getMappedRange(t, n);
				}, arguments);
			},
			__wbg_getRandomValues_01076ebaa66264dc: function() {
				return H(function(e, t) {
					globalThis.crypto.getRandomValues(P(e, t));
				}, arguments);
			},
			__wbg_getRandomValues_5d8c030b527203a6: function() {
				return H(function(e, t) {
					globalThis.crypto.getRandomValues(P(e, t));
				}, arguments);
			},
			__wbg_getRandomValues_8b6f1f663e6f188d: function() {
				return H(function(e, t) {
					globalThis.crypto.getRandomValues(P(e, t));
				}, arguments);
			},
			__wbg_getRandomValues_d2908e0b99612b91: function() {
				return H(function(e, t) {
					e.getRandomValues(t);
				}, arguments);
			},
			__wbg_getReader_5abb0715d3e2c3d1: function() {
				return H(function(e, t) {
					return e.getReader(t);
				}, arguments);
			},
			__wbg_getReader_d324704a106fa906: function() {
				return H(function(e) {
					return e.getReader();
				}, arguments);
			},
			__wbg_getTime_edc91481cbc4cd78: function(e) {
				return e.getTime();
			},
			__wbg_getTimezoneOffset_87127d92c2c117e9: function(e) {
				return e.getTimezoneOffset();
			},
			__wbg_get_2080c49015e35254: function() {
				return H(function(e, t) {
					return Reflect.get(e, t);
				}, arguments);
			},
			__wbg_get_556f1c9a5c587e8c: function() {
				return H(function(e, t, n, r) {
					let i = t.get(L(n, r));
					var a = U(i) ? 0 : G(i, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), o = X;
					I().setInt32((e >>> 0) + 4, o, !0), I().setInt32((e >>> 0) + 0, a, !0);
				}, arguments);
			},
			__wbg_get_635eea311fa1a291: function() {
				return H(function(e, t) {
					return Reflect.get(e, t);
				}, arguments);
			},
			__wbg_get_955bde2b2fe2defa: function(e, t) {
				let n = e[t >>> 0];
				return U(n) ? 0 : O(n);
			},
			__wbg_get_d7176cfb76d71114: function(e, t) {
				return e[t >>> 0];
			},
			__wbg_get_done_3bf2b4a34e149301: function(e) {
				let t = e.done;
				return U(t) ? 16777215 : +!!t;
			},
			__wbg_get_unchecked_e6325ad374eff861: function(e, t) {
				return e[t >>> 0];
			},
			__wbg_get_value_9454480da7066d61: function(e) {
				return e.value;
			},
			__wbg_gpu_514705c6dd1f0dab: function(e) {
				return e.gpu;
			},
			__wbg_has_eafa12e457ea88fb: function(e, t, n) {
				return e.has(L(t, n));
			},
			__wbg_headers_5fc0106c076eb731: function(e) {
				return e.headers;
			},
			__wbg_info_8554cb7af37427b6: function(e) {
				return e.info;
			},
			__wbg_instanceof_ArrayBuffer_12cdaa4161423e6b: function(e) {
				let t;
				try {
					t = e instanceof ArrayBuffer;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_FileSystemDirectoryHandle_4d0d8d8275d0019c: function(e) {
				let t;
				try {
					t = e instanceof FileSystemDirectoryHandle;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_GpuInternalError_9656d62da78447a8: function(e) {
				let t;
				try {
					t = e instanceof GPUInternalError;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_GpuOutOfMemoryError_7126123117d274a4: function(e) {
				let t;
				try {
					t = e instanceof GPUOutOfMemoryError;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_GpuValidationError_f18d09609dc737d7: function(e) {
				let t;
				try {
					t = e instanceof GPUValidationError;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_HtmlInputElement_28751c98d77a5a65: function(e) {
				let t;
				try {
					t = e instanceof HTMLInputElement;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_Map_0b4fc8b62e73f163: function(e) {
				let t;
				try {
					t = e instanceof Map;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_Promise_59148c6049d0e3a0: function(e) {
				let t;
				try {
					t = e instanceof Promise;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_Response_5b0b4f7f1daeae51: function(e) {
				let t;
				try {
					t = e instanceof Response;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_Uint8Array_d7aeb0dcb3108fea: function(e) {
				let t;
				try {
					t = e instanceof Uint8Array;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_instanceof_Window_5cf453f5639aa1a2: function(e) {
				let t;
				try {
					t = e instanceof Window;
				} catch {
					t = !1;
				}
				return t;
			},
			__wbg_isArray_bcf1376d0d732d08: function(e) {
				return Array.isArray(e);
			},
			__wbg_isFallbackAdapter_6a4fa7356d18310b: function(e) {
				return e.isFallbackAdapter;
			},
			__wbg_isSafeInteger_1a35ba4d31e71d38: function(e) {
				return Number.isSafeInteger(e);
			},
			__wbg_iterator_e4c5e8f68ada7b58: function() {
				return Symbol.iterator;
			},
			__wbg_label_fceb40a43a358e62: function(e, t) {
				let n = t.label, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
				I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
			},
			__wbg_length_186163212ffe79c3: function(e) {
				return e.length;
			},
			__wbg_length_b03a0fabb109b1e9: function(e) {
				return e.length;
			},
			__wbg_limits_4e444eb8c2e61c45: function(e) {
				return e.limits;
			},
			__wbg_limits_98515cc885d709ef: function(e) {
				return e.limits;
			},
			__wbg_location_7320782274fc691b: function(e) {
				return e.location;
			},
			__wbg_lost_25273dba897db03c: function(e) {
				return e.lost;
			},
			__wbg_mapAsync_b0597127f5037286: function(e, t, n, r) {
				return e.mapAsync(t >>> 0, n, r);
			},
			__wbg_maxBindGroupsPlusVertexBuffers_1face4afb5363937: function(e) {
				return e.maxBindGroupsPlusVertexBuffers;
			},
			__wbg_maxBindGroups_a0b7e55762f095b9: function(e) {
				return e.maxBindGroups;
			},
			__wbg_maxBindingsPerBindGroup_ec9067be38d6ec72: function(e) {
				return e.maxBindingsPerBindGroup;
			},
			__wbg_maxBufferSize_a9ce15e541c64cd2: function(e) {
				return e.maxBufferSize;
			},
			__wbg_maxColorAttachmentBytesPerSample_44089e129e1a2a1d: function(e) {
				return e.maxColorAttachmentBytesPerSample;
			},
			__wbg_maxColorAttachments_6bd8156394ba618c: function(e) {
				return e.maxColorAttachments;
			},
			__wbg_maxComputeInvocationsPerWorkgroup_7b086f15ef868934: function(e) {
				return e.maxComputeInvocationsPerWorkgroup;
			},
			__wbg_maxComputeWorkgroupSizeX_8bbe505e0ac8dc18: function(e) {
				return e.maxComputeWorkgroupSizeX;
			},
			__wbg_maxComputeWorkgroupSizeY_7228ed3935eecc31: function(e) {
				return e.maxComputeWorkgroupSizeY;
			},
			__wbg_maxComputeWorkgroupSizeZ_6092b56a967f6f8d: function(e) {
				return e.maxComputeWorkgroupSizeZ;
			},
			__wbg_maxComputeWorkgroupStorageSize_4773e3bd3936df36: function(e) {
				return e.maxComputeWorkgroupStorageSize;
			},
			__wbg_maxComputeWorkgroupsPerDimension_79222bf8e8a90fbd: function(e) {
				return e.maxComputeWorkgroupsPerDimension;
			},
			__wbg_maxDynamicStorageBuffersPerPipelineLayout_3ab5762b1b2c7fc2: function(e) {
				return e.maxDynamicStorageBuffersPerPipelineLayout;
			},
			__wbg_maxDynamicUniformBuffersPerPipelineLayout_722da31d0de1c256: function(e) {
				return e.maxDynamicUniformBuffersPerPipelineLayout;
			},
			__wbg_maxInterStageShaderVariables_821096d4b3020715: function(e) {
				return e.maxInterStageShaderVariables;
			},
			__wbg_maxSampledTexturesPerShaderStage_c6aea9e05c0a02ca: function(e) {
				return e.maxSampledTexturesPerShaderStage;
			},
			__wbg_maxSamplersPerShaderStage_3aa30f6c002d3a99: function(e) {
				return e.maxSamplersPerShaderStage;
			},
			__wbg_maxStorageBufferBindingSize_84a2c2433627fca2: function(e) {
				return e.maxStorageBufferBindingSize;
			},
			__wbg_maxStorageBuffersPerShaderStage_25b96748df28dc20: function(e) {
				return e.maxStorageBuffersPerShaderStage;
			},
			__wbg_maxStorageTexturesPerShaderStage_53ed734f26e6c1ad: function(e) {
				return e.maxStorageTexturesPerShaderStage;
			},
			__wbg_maxTextureArrayLayers_9ec487f1ce102992: function(e) {
				return e.maxTextureArrayLayers;
			},
			__wbg_maxTextureDimension1D_faef91b2e9fa6740: function(e) {
				return e.maxTextureDimension1D;
			},
			__wbg_maxTextureDimension2D_3a923eb2df4d9124: function(e) {
				return e.maxTextureDimension2D;
			},
			__wbg_maxTextureDimension3D_943321fe5945464e: function(e) {
				return e.maxTextureDimension3D;
			},
			__wbg_maxUniformBufferBindingSize_21e89ff761d576db: function(e) {
				return e.maxUniformBufferBindingSize;
			},
			__wbg_maxUniformBuffersPerShaderStage_19a0bfb0189f7254: function(e) {
				return e.maxUniformBuffersPerShaderStage;
			},
			__wbg_maxVertexAttributes_49aef6c51d07a280: function(e) {
				return e.maxVertexAttributes;
			},
			__wbg_maxVertexBufferArrayStride_f68c4029e6f047ec: function(e) {
				return e.maxVertexBufferArrayStride;
			},
			__wbg_maxVertexBuffers_ce9f15a623f9aac7: function(e) {
				return e.maxVertexBuffers;
			},
			__wbg_message_408f555d03641e84: function(e, t) {
				let n = t.message, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
				I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
			},
			__wbg_message_5223ba7df7256eac: function(e, t) {
				let n = t.message, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
				I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
			},
			__wbg_minStorageBufferOffsetAlignment_529f1f52e61188fc: function(e) {
				return e.minStorageBufferOffsetAlignment;
			},
			__wbg_minUniformBufferOffsetAlignment_519e26287e1996a3: function(e) {
				return e.minUniformBufferOffsetAlignment;
			},
			__wbg_msCrypto_d5f06fad6bf1409b: function(e) {
				return e.msCrypto;
			},
			__wbg_name_eceada78cb9b38d8: function(e, t) {
				let n = t.name, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
				I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
			},
			__wbg_name_f721590be23206c9: function(e, t) {
				let n = t.name, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
				I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
			},
			__wbg_name_fd11f69c917c5670: function(e) {
				return e.name;
			},
			__wbg_navigator_9641ab32fa612dd1: function(e) {
				return e.navigator;
			},
			__wbg_navigator_c17f443a6fe5d38d: function(e) {
				return e.navigator;
			},
			__wbg_new_0_36d738a0c8cfac43: function() {
				return /* @__PURE__ */ new Date();
			},
			__wbg_new_13de428334042d26: function(e) {
				return new Uint8Array(e);
			},
			__wbg_new_2bfd0f45e60518b1: function() {
				return H(function(e, t) {
					return new OffscreenCanvas(e >>> 0, t >>> 0);
				}, arguments);
			},
			__wbg_new_37eb45aaf5eeb820: function() {
				return [];
			},
			__wbg_new_3e95cd7386bb9a6c: function(e) {
				return new Date(e);
			},
			__wbg_new_7075786089b89c5e: function() {
				return /* @__PURE__ */ new Map();
			},
			__wbg_new_787b9fb330d55d78: function(e, t) {
				return Error(L(e, t));
			},
			__wbg_new_ba40181b3f24ac80: function(e, t) {
				try {
					var n = {
						a: e,
						b: t
					};
					return new Promise((e, t) => {
						let r = n.a;
						n.a = 0;
						try {
							return _(r, n.b, e, t);
						} finally {
							n.a = r;
						}
					});
				} finally {
					n.a = 0;
				}
			},
			__wbg_new_bb74001155cb8ca8: function() {
				return /* @__PURE__ */ Error();
			},
			__wbg_new_cd4348290afae586: function() {
				return {};
			},
			__wbg_new_from_slice_b8daf545a41c6aa0: function(e, t) {
				return new Uint8Array(P(e, t));
			},
			__wbg_new_typed_6b60b99917da27d6: function() {
				return {};
			},
			__wbg_new_typed_e09da9dae6ee5935: function(e, t) {
				try {
					var n = {
						a: e,
						b: t
					};
					return new Promise((e, t) => {
						let r = n.a;
						n.a = 0;
						try {
							return _(r, n.b, e, t);
						} finally {
							n.a = r;
						}
					});
				} finally {
					n.a = 0;
				}
			},
			__wbg_new_with_byte_offset_and_length_3cd32055a417f095: function(e, t, n) {
				return new Uint8Array(e, t >>> 0, n >>> 0);
			},
			__wbg_new_with_length_01b143a7e5dd5a3e: function(e) {
				return new Uint8Array(e >>> 0);
			},
			__wbg_new_with_str_and_init_d9f6b5611184e16b: function() {
				return H(function(e, t, n) {
					return new Request(L(e, t), n);
				}, arguments);
			},
			__wbg_next_178c1651c11432b3: function(e) {
				return e.next;
			},
			__wbg_next_af5ac6a08bb0a717: function() {
				return H(function(e) {
					return e.next();
				}, arguments);
			},
			__wbg_node_86166ff8ce1f2002: function(e) {
				return e.node;
			},
			__wbg_now_5a05bcddd8f4910c: function() {
				return H(function() {
					return Date.now();
				}, arguments);
			},
			__wbg_now_e7c6795a7f81e10f: function(e) {
				return e.now();
			},
			__wbg_ok_670a05555db5f713: function(e) {
				return e.ok;
			},
			__wbg_onSubmittedWorkDone_1190213cee1ecf7e: function(e) {
				return e.onSubmittedWorkDone();
			},
			__wbg_origin_dafa41a3ee9236b1: function() {
				return H(function(e, t) {
					let n = t.origin, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
					I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
				}, arguments);
			},
			__wbg_performance_7e4e4494fdc9d07a: function(e) {
				return e.performance;
			},
			__wbg_popErrorScope_182b8e03671d81ef: function(e) {
				return e.popErrorScope();
			},
			__wbg_process_91f425a63f58e399: function(e) {
				return e.process;
			},
			__wbg_prototypesetcall_13162965d1fe7aa3: function(e, t, n) {
				Uint8Array.prototype.set.call(P(e, t), n);
			},
			__wbg_pushErrorScope_fa7df784c43bdb51: function(e, t) {
				e.pushErrorScope(ie[t]);
			},
			__wbg_queueMicrotask_1e8503a8a690f0a3: function(e) {
				return e.queueMicrotask;
			},
			__wbg_queueMicrotask_4a1a4d8dd332373b: function(e) {
				queueMicrotask(e);
			},
			__wbg_queue_e250e2ebc49b39e0: function(e) {
				return e.queue;
			},
			__wbg_randomFillSync_34b023059e3363de: function() {
				return H(function(e, t) {
					e.randomFillSync(t);
				}, arguments);
			},
			__wbg_read_47f6c9507b91493f: function(e, t) {
				return e.read(t);
			},
			__wbg_read_e3bea75dace70752: function(e) {
				return e.read();
			},
			__wbg_reason_53e762e714b67b72: function(e) {
				let t = e.reason;
				return (re.indexOf(t) + 1 || 3) - 1;
			},
			__wbg_releaseLock_9680a9d0a69c4e61: function(e) {
				e.releaseLock();
			},
			__wbg_releaseLock_eddf1401c763f0b9: function(e) {
				e.releaseLock();
			},
			__wbg_requestAdapter_a539af006419f2e9: function(e, t) {
				return e.requestAdapter(t);
			},
			__wbg_requestDevice_5cb8a582e55d08cb: function(e, t) {
				return e.requestDevice(t);
			},
			__wbg_require_9a7d8cc2e1d275c0: function() {
				return H(function() {
					return module.require;
				}, arguments);
			},
			__wbg_resolveQuerySet_770f23fabac49845: function(e, t, n, r, i, a) {
				e.resolveQuerySet(t, n >>> 0, r >>> 0, i, a >>> 0);
			},
			__wbg_resolve_dbf78ab4942478b0: function(e) {
				return Promise.resolve(e);
			},
			__wbg_respond_d97c023ee981d1f5: function() {
				return H(function(e, t) {
					e.respond(t >>> 0);
				}, arguments);
			},
			__wbg_setBindGroup_4aa88516c8ab99c4: function() {
				return H(function(e, t, n, r, i, a, o) {
					e.setBindGroup(t >>> 0, n, N(r, i), a, o >>> 0);
				}, arguments);
			},
			__wbg_setBindGroup_c83391351ce68826: function(e, t, n) {
				e.setBindGroup(t >>> 0, n);
			},
			__wbg_setPipeline_5146f7b8d2b4af5c: function(e, t) {
				e.setPipeline(t);
			},
			__wbg_setTimeout_881437e9e12851a9: function(e, t) {
				globalThis.setTimeout(e, t);
			},
			__wbg_set_118fefd528ab0a79: function(e, t, n) {
				e.set(t, n >>> 0);
			},
			__wbg_set_2793479888329cb6: function() {
				return H(function(e, t, n) {
					return Reflect.set(e, t, n);
				}, arguments);
			},
			__wbg_set_8282f7e0d2d01336: function(e, t, n) {
				return e.set(t, n);
			},
			__wbg_set_access_b0a6fbebfbe53242: function(e, t) {
				e.access = ce[t];
			},
			__wbg_set_beginning_of_pass_write_index_c49071ff9c074e31: function(e, t) {
				e.beginningOfPassWriteIndex = t >>> 0;
			},
			__wbg_set_bind_group_layouts_383f681565a30d8a: function(e, t, n) {
				e.bindGroupLayouts = M(t, n);
			},
			__wbg_set_binding_bd7d6b01bb08823a: function(e, t) {
				e.binding = t >>> 0;
			},
			__wbg_set_binding_dbed4a234264971a: function(e, t) {
				e.binding = t >>> 0;
			},
			__wbg_set_buffer_76841cdbff393f1d: function(e, t) {
				e.buffer = t;
			},
			__wbg_set_buffer_91f4e8e05066c37a: function(e, t) {
				e.buffer = t;
			},
			__wbg_set_code_130aebc49c4cadd3: function(e, t, n) {
				e.code = L(t, n);
			},
			__wbg_set_compute_800b1231f347606b: function(e, t) {
				e.compute = t;
			},
			__wbg_set_count_dc87e26bec5f6dc3: function(e, t) {
				e.count = t >>> 0;
			},
			__wbg_set_d2d33b52458e984a: function(e, t, n) {
				e[t >>> 0] = n;
			},
			__wbg_set_device_1940fd5f9e2a7fee: function(e, t) {
				e.device = t;
			},
			__wbg_set_e4b9a833d288759a: function(e, t, n) {
				e[t] = n;
			},
			__wbg_set_end_of_pass_write_index_891ac71cf6a560c5: function(e, t) {
				e.endOfPassWriteIndex = t >>> 0;
			},
			__wbg_set_entries_552f52b2aa3b346d: function(e, t, n) {
				e.entries = M(t, n);
			},
			__wbg_set_entries_d9929dbfa2aaa9a7: function(e, t, n) {
				e.entries = M(t, n);
			},
			__wbg_set_entry_point_6c86140cb6e5243a: function(e, t, n) {
				e.entryPoint = L(t, n);
			},
			__wbg_set_external_texture_1bef5ba626275d0a: function(e, t) {
				e.externalTexture = t;
			},
			__wbg_set_feb3714f475485ba: function(e, t, n) {
				e.set(P(t, n));
			},
			__wbg_set_format_46b1c6b3acc10b24: function(e, t) {
				e.format = v[t];
			},
			__wbg_set_format_fd579d96fa4e468c: function(e, t) {
				e.format = v[t];
			},
			__wbg_set_has_dynamic_offset_6e5f3385eb579529: function(e, t) {
				e.hasDynamicOffset = t !== 0;
			},
			__wbg_set_label_08745022b1ec7b66: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_11c9eb57693a8459: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_22e3966c8d513ba6: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_5347fc976d15e94c: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_644bc1b32c7917b0: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_73c99dab6708c962: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_891876dd0e225368: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_89d2ffaf598df6a4: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_a7095396911c5801: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_cba03ffef7ae90a3: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_label_d0d693a97f5be626: function(e, t, n) {
				e.label = L(t, n);
			},
			__wbg_set_layout_200fc3b143da0a9e: function(e, t) {
				e.layout = t;
			},
			__wbg_set_layout_599d761209e4b03f: function(e, t) {
				e.layout = t;
			},
			__wbg_set_layout_gpu_auto_layout_mode_eb40dfd1eca5b9d3: function(e, t) {
				e.layout = te[t];
			},
			__wbg_set_mapped_at_creation_8af5b87ccb898bbe: function(e, t) {
				e.mappedAtCreation = t !== 0;
			},
			__wbg_set_method_639e69af35614d36: function(e, t, n) {
				e.method = L(t, n);
			},
			__wbg_set_min_binding_size_f64_c6d68d773b7051d3: function(e, t) {
				e.minBindingSize = t;
			},
			__wbg_set_mode_07e051ad8b4e2126: function(e, t) {
				e.mode = ue[t];
			},
			__wbg_set_mode_c378929183266d16: function(e, t) {
				e.mode = b[t];
			},
			__wbg_set_module_05c14f520e88acaa: function(e, t) {
				e.module = t;
			},
			__wbg_set_multisampled_ae3f9f01a324f57c: function(e, t) {
				e.multisampled = t !== 0;
			},
			__wbg_set_offset_f64_9374d9e912985773: function(e, t) {
				e.offset = t;
			},
			__wbg_set_onchange_e925732f8de7ba15: function(e, t) {
				e.onchange = t;
			},
			__wbg_set_onuncapturederror_19ad0d0daa325d10: function(e, t) {
				e.onuncapturederror = t;
			},
			__wbg_set_power_preference_6bc1d2697a0e7374: function(e, t) {
				e.powerPreference = ae[t];
			},
			__wbg_set_query_set_6acda8912691b8d6: function(e, t) {
				e.querySet = t;
			},
			__wbg_set_required_features_5bda1420e19461b2: function(e, t, n) {
				e.requiredFeatures = M(t, n);
			},
			__wbg_set_required_limits_e78b923d73f9b596: function(e, t) {
				e.requiredLimits = t;
			},
			__wbg_set_resource_0f960a4279e7e400: function(e, t) {
				e.resource = t;
			},
			__wbg_set_resource_gpu_buffer_binding_53a2189a77dd38be: function(e, t) {
				e.resource = t;
			},
			__wbg_set_resource_gpu_texture_view_9153a2356b958667: function(e, t) {
				e.resource = t;
			},
			__wbg_set_sample_type_563589178fc892fe: function(e, t) {
				e.sampleType = le[t];
			},
			__wbg_set_sampler_ccdca76ef8e642ca: function(e, t) {
				e.sampler = t;
			},
			__wbg_set_size_f64_3ff72c0d736c42a1: function(e, t) {
				e.size = t;
			},
			__wbg_set_size_f64_9b65e4916b2eb111: function(e, t) {
				e.size = t;
			},
			__wbg_set_storage_texture_b9e95e260c9d49a3: function(e, t) {
				e.storageTexture = t;
			},
			__wbg_set_texture_84a5f84f0f451291: function(e, t) {
				e.texture = t;
			},
			__wbg_set_timestamp_writes_78a9445dbac5c902: function(e, t) {
				e.timestampWrites = t;
			},
			__wbg_set_type_813f0d8c7822259c: function(e, t) {
				e.type = oe[t];
			},
			__wbg_set_type_9f32b0fcce9b6bbd: function(e, t, n) {
				e.type = L(t, n);
			},
			__wbg_set_type_ac87cc570da17000: function(e, t) {
				e.type = ne[t];
			},
			__wbg_set_type_f3d1ad35dc7889f9: function(e, t) {
				e.type = se[t];
			},
			__wbg_set_usage_bac3cabe90090275: function(e, t) {
				e.usage = t >>> 0;
			},
			__wbg_set_view_dimension_e9e9cd07d7ad686d: function(e, t) {
				e.viewDimension = y[t];
			},
			__wbg_set_view_dimension_eb197c35c45e572c: function(e, t) {
				e.viewDimension = y[t];
			},
			__wbg_set_visibility_65413465e7b24eb6: function(e, t) {
				e.visibility = t >>> 0;
			},
			__wbg_size_07cba13a82cfea3d: function(e) {
				return e.size;
			},
			__wbg_stack_575c4e0918581b9c: function(e, t) {
				let n = t.stack, r = G(n, Z.__wbindgen_malloc_command_export, Z.__wbindgen_realloc_command_export), i = X;
				I().setInt32((e >>> 0) + 4, i, !0), I().setInt32((e >>> 0) + 0, r, !0);
			},
			__wbg_static_accessor_GLOBAL_THIS_003ee833af9699fc: function() {
				let e = typeof globalThis > "u" ? void 0 : globalThis;
				return U(e) ? 0 : O(e);
			},
			__wbg_static_accessor_GLOBAL_e4293fb22cbe77da: function() {
				let e = typeof global > "u" ? void 0 : global;
				return U(e) ? 0 : O(e);
			},
			__wbg_static_accessor_SELF_53bb20457401453d: function() {
				let e = typeof self > "u" ? void 0 : self;
				return U(e) ? 0 : O(e);
			},
			__wbg_static_accessor_WINDOW_b5e0810bfecb7feb: function() {
				let e = typeof window > "u" ? void 0 : window;
				return U(e) ? 0 : O(e);
			},
			__wbg_status_cb85b6c8d1769fa1: function(e) {
				return e.status;
			},
			__wbg_stream_c91a2af6c0617ac2: function(e) {
				return e.stream();
			},
			__wbg_subarray_58f388a9247ac0bb: function(e, t, n) {
				return e.subarray(t >>> 0, n >>> 0);
			},
			__wbg_subgroupMaxSize_3586e822dc3603f6: function(e) {
				return e.subgroupMaxSize;
			},
			__wbg_subgroupMinSize_17f758985cdd1dab: function(e) {
				return e.subgroupMinSize;
			},
			__wbg_submit_077c85cc28e36892: function(e, t, n) {
				e.submit(M(t, n));
			},
			__wbg_then_3a4f899454bcf8c9: function(e, t) {
				return e.then(t);
			},
			__wbg_then_656f253a5dd7d8ea: function(e, t, n) {
				return e.then(t, n);
			},
			__wbg_then_e3f7f2d365708be8: function(e, t) {
				return e.then(t);
			},
			__wbg_toString_55ffdf586349746b: function(e) {
				return e.toString();
			},
			__wbg_unconfigure_835307f58dc68d80: function(e) {
				e.unconfigure();
			},
			__wbg_unmap_6a96b14c9ef5f7f5: function(e) {
				e.unmap();
			},
			__wbg_usage_55199e9752f988c1: function(e) {
				return e.usage;
			},
			__wbg_valueOf_2ad4a09774ac959e: function(e) {
				return e.valueOf();
			},
			__wbg_value_e0f328965e184931: function(e) {
				return e.value;
			},
			__wbg_versions_6e128a981b0df859: function(e) {
				return e.versions;
			},
			__wbg_view_3b708d3bdaf3fc96: function(e) {
				let t = e.view;
				return U(t) ? 0 : O(t);
			},
			__wbg_writeBuffer_d7640e64ceb69371: function() {
				return H(function(e, t, n, r, i, a, o) {
					e.writeBuffer(t, n, P(r, i), a, o);
				}, arguments);
			},
			__wbindgen_generic_0000000000000001: function(e, t) {
				return W(e, t, u);
			},
			__wbindgen_generic_0000000000000002: function(e, t) {
				return W(e, t, m);
			},
			__wbindgen_generic_0000000000000003: function(e, t) {
				return W(e, t, d);
			},
			__wbindgen_generic_0000000000000004: function(e, t) {
				return W(e, t, h);
			},
			__wbindgen_generic_0000000000000005: function(e, t) {
				return W(e, t, f);
			},
			__wbindgen_generic_0000000000000006: function(e, t) {
				return W(e, t, p);
			},
			__wbindgen_generic_0000000000000007: function(e, t) {
				return W(e, t, g);
			},
			__wbindgen_generic_0000000000000008: function(e, t) {
				return W(e, t, ee);
			},
			__wbindgen_generic_0000000000000009: function(e) {
				return e;
			},
			__wbindgen_generic_000000000000000a: function(e) {
				return e;
			},
			__wbindgen_generic_000000000000000b: function(e, t) {
				return P(e, t);
			},
			__wbindgen_generic_000000000000000c: function(e, t) {
				return L(e, t);
			},
			__wbindgen_generic_000000000000000d: function(e) {
				return BigInt.asUintN(64, e);
			},
			__wbindgen_generic_000000000000000e: function(e, t) {
				var n = j(e, t);
				return Z.__wbindgen_free_command_export(e, t * 4, 4), n;
			},
			__wbindgen_init_externref_table: function() {
				let e = Z.__wbindgen_externrefs;
				e.set(0, void 0), e.set(1024, void 0), e.set(1025, null), e.set(1026, !0), e.set(1027, !1);
			}
		}
	};
}
function u(e, t, n) {
	Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___wasm_bindgen_f0d0eab098071f69___JsValue______true_(e, t, n);
}
function d(e, t, n) {
	Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___web_sys_17a0e45a4495538f___features__gen_Event__Event______true_(e, t, n);
}
function f(e, t, n) {
	Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___wgpu_37020baca9929527___backend__webgpu__webgpu_sys__gen_GpuDeviceLostInfo__GpuDeviceLostInfo______true_(e, t, n);
}
function p(e, t, n) {
	Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___wgpu_37020baca9929527___backend__webgpu__webgpu_sys__gen_GpuDeviceLostInfo__GpuDeviceLostInfo______true__41(e, t, n);
}
function m(e, t, n) {
	let r = Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___wasm_bindgen_f0d0eab098071f69___JsValue__core_7d5f0a2ba6a62c33___result__Result_____wasm_bindgen_f0d0eab098071f69___JsError___true_(e, t, n);
	if (r[1]) throw K(r[0]);
}
function h(e, t, n) {
	let r = Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___wasm_bindgen_f0d0eab098071f69___sys__JsNullable_wgpu_37020baca9929527___backend__webgpu__webgpu_sys__gen_GpuError__GpuError___core_7d5f0a2ba6a62c33___result__Result_____wasm_bindgen_f0d0eab098071f69___JsError___true_(e, t, n);
	if (r[1]) throw K(r[0]);
}
function g(e, t, n) {
	let r = Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___wasm_bindgen_f0d0eab098071f69___sys__JsNullable_wgpu_37020baca9929527___backend__webgpu__webgpu_sys__gen_GpuError__GpuError___core_7d5f0a2ba6a62c33___result__Result_____wasm_bindgen_f0d0eab098071f69___JsError___true__42(e, t, n);
	if (r[1]) throw K(r[0]);
}
function ee(e, t, n) {
	let r = Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___wasm_bindgen_f0d0eab098071f69___sys__JsNullable_wgpu_37020baca9929527___backend__webgpu__webgpu_sys__gen_GpuError__GpuError___core_7d5f0a2ba6a62c33___result__Result_____wasm_bindgen_f0d0eab098071f69___JsError___true__43(e, t, n);
	if (r[1]) throw K(r[0]);
}
function _(e, t, n, r) {
	Z.wasm_bindgen_f0d0eab098071f69___convert__closures_____invoke___js_sys_c6ca06ede77db80d___Function_fn_wasm_bindgen_f0d0eab098071f69___JsValue_____wasm_bindgen_f0d0eab098071f69___sys__Undefined___js_sys_c6ca06ede77db80d___Function_fn_wasm_bindgen_f0d0eab098071f69___JsValue_____wasm_bindgen_f0d0eab098071f69___sys__Undefined_______true_(e, t, n, r);
}
var te = ["auto"], ne = [
	"uniform",
	"storage",
	"read-only-storage"
], re = ["unknown", "destroyed"], ie = [
	"validation",
	"out-of-memory",
	"internal"
], ae = ["low-power", "high-performance"], oe = ["occlusion", "timestamp"], se = [
	"filtering",
	"non-filtering",
	"comparison"
], ce = [
	"write-only",
	"read-only",
	"read-write"
], v = /* @__PURE__ */ "r8unorm.r8snorm.r8uint.r8sint.r16unorm.r16snorm.r16uint.r16sint.r16float.rg8unorm.rg8snorm.rg8uint.rg8sint.r32uint.r32sint.r32float.rg16unorm.rg16snorm.rg16uint.rg16sint.rg16float.rgba8unorm.rgba8unorm-srgb.rgba8snorm.rgba8uint.rgba8sint.bgra8unorm.bgra8unorm-srgb.rgb9e5ufloat.rgb10a2uint.rgb10a2unorm.rg11b10ufloat.rg32uint.rg32sint.rg32float.rgba16unorm.rgba16snorm.rgba16uint.rgba16sint.rgba16float.rgba32uint.rgba32sint.rgba32float.stencil8.depth16unorm.depth24plus.depth24plus-stencil8.depth32float.depth32float-stencil8.bc1-rgba-unorm.bc1-rgba-unorm-srgb.bc2-rgba-unorm.bc2-rgba-unorm-srgb.bc3-rgba-unorm.bc3-rgba-unorm-srgb.bc4-r-unorm.bc4-r-snorm.bc5-rg-unorm.bc5-rg-snorm.bc6h-rgb-ufloat.bc6h-rgb-float.bc7-rgba-unorm.bc7-rgba-unorm-srgb.etc2-rgb8unorm.etc2-rgb8unorm-srgb.etc2-rgb8a1unorm.etc2-rgb8a1unorm-srgb.etc2-rgba8unorm.etc2-rgba8unorm-srgb.eac-r11unorm.eac-r11snorm.eac-rg11unorm.eac-rg11snorm.astc-4x4-unorm.astc-4x4-unorm-srgb.astc-5x4-unorm.astc-5x4-unorm-srgb.astc-5x5-unorm.astc-5x5-unorm-srgb.astc-6x5-unorm.astc-6x5-unorm-srgb.astc-6x6-unorm.astc-6x6-unorm-srgb.astc-8x5-unorm.astc-8x5-unorm-srgb.astc-8x6-unorm.astc-8x6-unorm-srgb.astc-8x8-unorm.astc-8x8-unorm-srgb.astc-10x5-unorm.astc-10x5-unorm-srgb.astc-10x6-unorm.astc-10x6-unorm-srgb.astc-10x8-unorm.astc-10x8-unorm-srgb.astc-10x10-unorm.astc-10x10-unorm-srgb.astc-12x10-unorm.astc-12x10-unorm-srgb.astc-12x12-unorm.astc-12x12-unorm-srgb".split("."), le = [
	"float",
	"unfilterable-float",
	"depth",
	"sint",
	"uint"
], y = [
	"1d",
	"2d",
	"2d-array",
	"cube",
	"cube-array",
	"3d"
], b = ["byob"], x = ["bytes"], ue = [
	"same-origin",
	"no-cors",
	"cors",
	"navigate"
], S = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_brushapp_free(e, 1)), C = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_brushmessage_free(e, 1)), w = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_brushsplatbuffers_free(e, 1)), T = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_brushsplats_free(e, 1)), de = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_intounderlyingbytesource_free(e, 1)), fe = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_intounderlyingsink_free(e, 1)), E = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_intounderlyingsource_free(e, 1)), D = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbg_training_free(e, 1));
function O(e) {
	let t = Z.__externref_table_alloc_command_export();
	return Z.__wbindgen_externrefs.set(t, e), t;
}
var k = typeof FinalizationRegistry > "u" ? {
	register: () => {},
	unregister: () => {}
} : new FinalizationRegistry((e) => Z.__wbindgen_destroy_closure_command_export(e.a, e.b));
function A(e) {
	switch (typeof e) {
		case "number":
		case "boolean":
		case "undefined": return `${e}`;
		case "string": return JSON.stringify(e);
		case "bigint": return `${e}n`;
		case "symbol": return e.description === void 0 ? "Symbol" : `Symbol(${e.description})`;
		case "function": return typeof e.name == "string" && e.name !== "" ? `Function(${e.name})` : "Function";
		case "object": {
			if (e === null) return "null";
			if (Array.isArray(e)) return "[" + Array.from(e, A).join(", ") + "]";
			if (e instanceof Error) return `${e.name}: ${e.message}\n${e.stack}`;
			let t = toString.call(e), n = /\[object ([^\]]+)\]/.exec(t)?.[1];
			if (n === void 0) return t;
			if (n === "Object") try {
				return "Object(" + JSON.stringify(e) + ")";
			} catch {
				return "Object";
			}
			return n;
		}
	}
}
function j(e, t) {
	e >>>= 0;
	let n = I(), r = [];
	for (let i = e; i < e + 4 * t; i += 4) r.push(Z.__wbindgen_externrefs.get(n.getUint32(i, !0)));
	return Z.__externref_drop_slice_command_export(e, t), r;
}
function M(e, t) {
	e >>>= 0;
	let n = I(), r = [];
	for (let i = e; i < e + 4 * t; i += 4) r.push(Z.__wbindgen_externrefs.get(n.getUint32(i, !0)));
	return r;
}
function N(e, t) {
	return e >>>= 0, z().subarray(e / 4, e / 4 + t);
}
function P(e, t) {
	return e >>>= 0, V().subarray(e / 1, e / 1 + t);
}
var F = null;
function I() {
	return (F === null || F.buffer.detached === !0 || F.buffer.detached === void 0 && F.buffer !== Z.memory.buffer) && (F = new DataView(Z.memory.buffer)), F;
}
function L(e, t) {
	return e >>>= 0, me(V().subarray(e, e + t));
}
var R = null;
function z() {
	return (R === null || R.byteLength === 0) && (R = new Uint32Array(Z.memory.buffer)), R;
}
var B = null;
function V() {
	return (B === null || B.byteLength === 0) && (B = new Uint8Array(Z.memory.buffer)), B;
}
function H(e, t) {
	try {
		return e.apply(this, t);
	} catch (e) {
		let t = O(e);
		Z.__wbindgen_exn_store_command_export(t);
	}
}
function U(e) {
	return e == null;
}
function W(e, t, n) {
	let r = {
		a: e,
		b: t,
		cnt: 1
	}, i = (...e) => {
		r.cnt++;
		let t = r.a;
		r.a = 0;
		try {
			return n(t, r.b, ...e);
		} finally {
			r.a = t, i._wbg_cb_unref();
		}
	};
	return i._wbg_cb_unref = () => {
		--r.cnt === 0 && (Z.__wbindgen_destroy_closure_command_export(r.a, r.b), r.a = 0, k.unregister(r));
	}, k.register(i, r, r), i;
}
function G(e, t, n) {
	if (n === void 0) {
		let n = Y.encode(e), r = t(n.length, 1) >>> 0;
		return V().subarray(r, r + n.length).set(n), X = n.length, r;
	}
	let r = e.length, i = t(r, 1) >>> 0, a = V(), o = 0;
	for (; o < r; o++) {
		let t = e.charCodeAt(o);
		if (t > 127) break;
		a[i + o] = t;
	}
	if (o !== r) {
		o !== 0 && (e = e.slice(o)), i = n(i, r, r = o + e.length * 3, 1) >>> 0;
		let t = V().subarray(i + o, i + r), a = Y.encodeInto(e, t);
		o += a.written, i = n(i, r, o, 1) >>> 0;
	}
	return X = o, i;
}
function K(e) {
	let t = Z.__wbindgen_externrefs.get(e);
	return Z.__externref_table_dealloc_command_export(e), t;
}
var q = new TextDecoder("utf-8", { ignoreBOM: !0 });
q.decode();
var pe = 2146435072, J = 0;
function me(e) {
	return J += e.length, J >= pe && (q = new TextDecoder("utf-8", { ignoreBOM: !0 }), q.decode(), J = e.length), q.decode(e);
}
var Y = new TextEncoder();
"encodeInto" in Y || (Y.encodeInto = function(e, t) {
	let n = Y.encode(e);
	return t.set(n), {
		read: e.length,
		written: n.length
	};
});
var X = 0, Z;
function Q(e, t) {
	return Z = e.exports, F = null, R = null, B = null, Z.__wbindgen_start(), Z;
}
async function he(e, t) {
	if (typeof Response == "function" && e instanceof Response) {
		if (!e.ok) throw Error(`failed to fetch Wasm: ${e.status} ${e.statusText} fetching '${e.url}'`);
		if (typeof WebAssembly.instantiateStreaming == "function") try {
			return await WebAssembly.instantiateStreaming(e, t);
		} catch (t) {
			if (n(e.type) && e.headers.get("Content-Type") !== "application/wasm") console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", t);
			else throw t;
		}
		let r = await e.arrayBuffer();
		return await WebAssembly.instantiate(r, t);
	}
	{
		let n = await WebAssembly.instantiate(e, t);
		return n instanceof WebAssembly.Instance ? {
			instance: n,
			module: e
		} : n;
	}
	function n(e) {
		switch (e) {
			case "basic":
			case "cors":
			case "default": return !0;
		}
		return !1;
	}
}
function ge(e) {
	if (Z !== void 0) return Z;
	e !== void 0 && (Object.getPrototypeOf(e) === Object.prototype ? {module: e} = e : console.warn("using deprecated parameters for `initSync()`; pass a single object instead"));
	let t = l();
	return e instanceof WebAssembly.Module || (e = new WebAssembly.Module(e)), Q(new WebAssembly.Instance(e, t), e);
}
var $;
async function _e(e) {
	return Z === void 0 ? ($ === void 0 && ($ = ve(e), $.catch(() => {
		$ = void 0;
	})), $) : Z;
}
async function ve(e) {
	if (e !== void 0 && (Object.getPrototypeOf(e) === Object.prototype ? {module_or_path: e} = e : console.warn("using deprecated parameters for the initialization function; pass a single object instead")), e === void 0) throw Error("brush-js : binaire WebAssembly à fournir (module_or_path)");
	let t = l();
	(typeof e == "string" || typeof Request == "function" && e instanceof Request || typeof URL == "function" && e instanceof URL) && (e = fetch(e));
	let { instance: n, module: r } = await he(await e, t);
	return Q(n, r);
}
export { e as BrushApp, t as BrushMessage, n as BrushMessageKind, r as BrushSplatBuffers, i as BrushSplats, a as IntoUnderlyingByteSource, o as IntoUnderlyingSink, s as IntoUnderlyingSource, c as Training, _e as default, ge as initSync };
