"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var PromptFileService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptFileService = void 0;
const common_1 = require("@nestjs/common");
const node_fs_1 = require("node:fs");
const path = __importStar(require("node:path"));
let PromptFileService = class PromptFileService {
    static { PromptFileService_1 = this; }
    static SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    async loadPrompt(slug) {
        const file = this.resolveFile(slug, 'prompt.md');
        const text = await node_fs_1.promises.readFile(file, 'utf8');
        if (text.trim() === '') {
            throw new Error(`AI prompt file for '${slug}' is empty`);
        }
        return text;
    }
    async loadSchema(slug) {
        const file = this.resolveFile(slug, 'schema.json');
        const raw = await node_fs_1.promises.readFile(file, 'utf8');
        let parsed;
        try {
            parsed = JSON.parse(raw);
        }
        catch {
            throw new Error(`AI schema file for '${slug}' is not valid JSON`);
        }
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error(`AI schema file for '${slug}' must be a JSON object`);
        }
        return parsed;
    }
    resolveFile(slug, filename) {
        if (!PromptFileService_1.SLUG_PATTERN.test(slug)) {
            throw new Error(`Invalid AI capability slug: '${slug}'`);
        }
        return path.join(process.cwd(), 'ai', slug, filename);
    }
};
exports.PromptFileService = PromptFileService;
exports.PromptFileService = PromptFileService = PromptFileService_1 = __decorate([
    (0, common_1.Injectable)()
], PromptFileService);
//# sourceMappingURL=prompt-file.service.js.map