import {
  AuditService,
  GlobalController,
  PrismaService,
  QueryBuilderService,
  ResourcePolicy,
  ResourceService,
  RhinoConfigService,
   RhinoException,
  ScopeService,
  SerializerService,
  ValidationService,
} from '@rhino-dev/rhino-nestjs';

export function buildEnv(rawConfig: any, initialData: Record<string, any[]> = {}) {
  const data: Record<string, any[]> = {};
  for (const [k, v] of Object.entries(initialData)) {
    data[k] = v.map((row) => ({ ...row }));
  }

  const makeDelegate = (name: string) => {
    if (!data[name]) data[name] = [];
    return {
      findMany: async ({ where = {} }: any = {}) => {
        return data[name].filter((row) =>
          Object.entries(where).every(([wk, wv]) => {
            if (wv && typeof wv === 'object' && 'not' in wv) {
              return row[wk] !== (wv as any).not;
            }
            return row[wk] === wv;
          }),
        );
      },
      count: async ({ where = {} }: any = {}) => {
        const rows = await makeDelegate(name).findMany({ where });
        return rows.length;
      },
      findFirst: async ({ where = {} }: any = {}) => {
        const rows = await makeDelegate(name).findMany({ where });
        return rows[0] ?? null;
      },
      findUnique: async ({ where = {} }: any = {}) => {
        const rows = await makeDelegate(name).findMany({ where });
        return rows[0] ?? null;
      },
      create: async ({ data: rowData }: any) => {
        const row = { id: data[name].length + 1, ...rowData };
        data[name].push(row);
        return row;
      },
      update: async ({ where, data: patch }: any) => {
        const existing = await makeDelegate(name).findFirst({ where });
        if (!existing) return null;
        Object.assign(existing, patch);
        return existing;
      },
      updateMany: async ({ where, data: patch }: any) => {
        const rows = await makeDelegate(name).findMany({ where });
        for (const r of rows) Object.assign(r, patch);
        return { count: rows.length };
      },
      delete: async ({ where }: any) => {
        const idx = data[name].findIndex((r) =>
          Object.entries(where).every(([wk, wv]) => r[wk] === wv),
        );
        if (idx >= 0) data[name].splice(idx, 1);
        return true;
      },
      deleteMany: async ({ where }: any) => {
        const before = data[name].length;
        data[name] = data[name].filter(
          (r) => !Object.entries(where).every(([wk, wv]) => r[wk] === wv),
        );
        return { count: before - data[name].length };
      },
    };
  };

  const client: any = new Proxy(
    { _data: data },
    {
      get(target, prop: string) {
        if (prop === '_data') return target._data;
        return makeDelegate(prop);
      },
    },
  );

  const config = new RhinoConfigService({ ...rawConfig, prismaClient: client });
  const prisma = new PrismaService(config);
  const queryBuilder = new QueryBuilderService();
  const scopes = new ScopeService();
  const resources = new ResourceService(prisma, config, queryBuilder, scopes);
  const serializer = new SerializerService(config);
  const validator = new ValidationService();
  const audit = new AuditService(prisma);
  const rawGlobal = new GlobalController(config, resources, serializer, validator, audit);

  const checkPolicy = (slug: string, action: string, req: any) => {
    const reg = config.model(slug);
    const PolicyCls = reg?.policy ?? ResourcePolicy;
    const policy = new PolicyCls();
    policy.resourceSlug = slug;
    const methodMap: Record<string, string> = {
      index: 'viewAny',
      show: 'view',
      store: 'create',
      update: 'update',
      destroy: 'delete',
    };
    const m = methodMap[action] ?? action;
    const ok =
      m === 'view' || m === 'update' || m === 'delete'
        ? (policy as any)[m](req?.user, {}, req?.organization)
        : (policy as any)[m](req?.user, req?.organization);
    if (!ok) {
      throw RhinoException.forbidden();
    }
  };

  const global = {
    index: async (slug: string, query: any, req: any) => {
      checkPolicy(slug, 'index', req);
      return rawGlobal.index(slug, query, req);
    },
    show: async (slug: string, id: string, query: any, req: any) => {
      checkPolicy(slug, 'show', req);
      return rawGlobal.show(slug, id, query, req);
    },
    store: async (slug: string, body: any, req: any) => {
      checkPolicy(slug, 'store', req);
      return rawGlobal.store(slug, body, req);
    },
    update: async (slug: string, id: string, body: any, req: any) => {
      checkPolicy(slug, 'update', req);
      return rawGlobal.update(slug, id, body, req);
    },
    destroy: async (slug: string, id: string, req: any) => {
      checkPolicy(slug, 'destroy', req);
      return rawGlobal.destroy(slug, id, req);
    },
  };

  return {
    client,
    config,
    controllers: { global },
  };
}
