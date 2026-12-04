# Fontes e anotações da pesquisa

Fatos conferidos na documentação oficial do WSO2 API Manager 4.7.0 enquanto o curso e as questões foram escritos.
Fonte principal: repositório `wso2/docs-apim`, branch `4.7.0` (commit `1aeb2a4`), pasta `en/docs`.
O site `apim.docs.wso2.com` bloqueia leitura automática; para conferir algo, clone o repositório:

```bash
git clone --depth 1 --branch 4.7.0 --filter=blob:none --sparse https://github.com/wso2/docs-apim.git
cd docs-apim && git sparse-checkout set en/docs
```

Páginas das provas: wso2.com/training/certification (Developer V4 e Practitioner V4), consultadas em 2026-12-04.

## Pendências conhecidas

- Confirmar a duração e o preço da prova **Developer V4** (a página consultada não mostrava; o simulado usa 150 min marcado como estimativa em `assets/js/exam/domains.js`).
- Ideias para próximas rodadas: mais questões base por lição (hoje 6), desenhos animados como no WSO2 MI Visual, laboratório de OAuth com o fluxo do authorization code.

---


## Provas (wso2.com/training/certification)
- Developer V4: APIM 4.7, 50 questões, online, proctored. Pesos: Working with APIs 39, Dev Portal 2, AI 5, Admin+config 11, Security 12, Rate limiting 6, Governance 2, Gateway 7, Published APIs 2, Architecture 4, Components 2, Deployment 4, Extending 4 (=100). Duração/preço não vistos na página (provas Developer da WSO2 costumam ser 150 min/US$100 — conferir).
- Practitioner V4: APIM 4.7, 30 questões, 90 min, proctored, US$ 50, duas tentativas por inscrição. Pesos: Working with APIs 18, AI 16, Admin 2, Config 2, Security 20, Rate limiting 6, Governance 2, Gateway 6, Monetization 1, Architecture 10, Components 14, Extending 2, CI/CD 1 (=100).
- Sample question oficial: workflow NÃO suportado = "API update workflow" (suportados incluem app creation, API state change, subscription tier update). Dev Portal NÃO é runtime (é control plane); Gateway é runtime.
- FAQ: certificação V4 vale para todas as 4.x.

## 4.7 novidades (about-this-release)
- Platform Gateway (Envoy, HTTP/2 e HTTP/3; APIM como control plane).
- API keys vinculadas à API (API-bound), validação de subscription, validade, restrição por IP/referrer.
- Criptografia simétrica padrão AES-256 GCM (cipher tool e secure vault também; apictl).
- Múltiplos client secrets por aplicação OAuth (mostrado só na criação; limite configurável).
- AsyncAPI 3.0.x (novas Async APIs já em 3.x; importa 2.x).
- MCP Governance (rulesets para MCP servers, modo síncrono ou assíncrono); MCP Analytics (métodos JSON-RPC, uso de tools).
- Asgardeo como Key Manager (connector).
- Guardrail Semantic Tool Filtering (top-N ou threshold).
- Multi-model routing: Intelligent Model Routing e Semantic Model Routing.
- JDK 21 e 25 apenas.
- Persistência de JWT desligada por padrão (tokens JWT não vão pro banco).
- SOAP no Dev Portal: WSDL por URL, operações SOAP visíveis.

## Arquitetura
- Control plane: Publisher, Developer Portal, Service Catalog, Key Manager (STS). Data plane: Gateway (Classic/Universal, Kubernetes Gateway, Immutable Gateway). Traffic Manager: motor de throttling dinâmico + publica eventos de artefato via JMS topic para manter o mapa em memória do gateway.
- Classic Gateway valida JWT: assinatura, issuer, expiração e subscription (mapa em memória).
- Key Manager: OAuth2, Basic, Mutual SSL, API Key; endpoint de revogação; valida scopes; pode gerar JWT para backend; terceiros: Okta, Auth0, Keycloak (+ IS, Asgardeo, PingFederate, Azure AD...).
- 5 componentes: Gateway, Key Manager, Traffic Manager, Publisher, Developer Portal.
- Distribuições: API Control Plane (ACP: KM + Publisher + DevPortal), Classic Gateway (Universal), Traffic Manager. Perfis: -Dprofile=control-plane | gateway-worker | traffic-manager | key-manager; profileSetup.sh.
- Padrões: 0 single node; 1 all-in-one HA (active-active, LB); 2 simple scalable (gateway separado); 3 distribuído recomendado (CP, TM, GW separados); 4 = 3 + KM separado; 5 = 2 + KM separado (só K8s); 6 IS como KM. Multi-DC: active-active e active-passive (CP central).
- Bancos: WSO2AM_DB (apim_db) e WSO2_SHARED_DB (shared_db). Gateway não deve remover totalmente o shared_db (registry/user core).
- Portas (offset 0): 9443 HTTPS servlet (portais /publisher /devportal /admin /carbon), 9763 HTTP servlet, 8280 HTTP gateway (passthrough), 8243 HTTPS gateway, 5672 broker interno (JMS), 9611 TCP throttling events (binary), 9711 SSL throttling events, 9099 WebSocket, 10389 LDAP embutido, 11111 RMI, 9999 JMX. Offset em [server] offset ou -DportOffset. Raiz 9443 vai para Publisher por padrão.

## Ciclo de vida (padrão)
- Estados: CREATED, PRE-RELEASED (Prototyped), PUBLISHED, BLOCKED, DEPRECATED, RETIRED.
- Transições: Created → Publish | Deploy as a Prototype. Prototyped → Publish | Demote to Created | Deploy as a Prototype. Published → Block | Deploy as a Prototype | Demote to Created | Deprecate | Publish. Blocked → Deprecate | Re-Publish. Deprecated → Retire. Retired: fim.
- Checklist (Created/Prototyped): "Deprecate old versions after publishing the API", "Requires re-subscription when publishing the API".
- BLOCKED: chamadas bloqueadas e some do DevPortal. DEPRECATED: sem novas subscriptions, segue no gateway para assinantes atuais. RETIRED: sai do gateway e do DevPortal. CREATED: não visível no DevPortal.
- Customizar: Admin Portal → Advanced → LifeCycle (JSON); manter PUBLISHED e PRE-RELEASED; não mudar o nome; reiniciar.

## Revisões
- Publicar (lifecycle) e implantar (gateway) são desacoplados. Deploy = criar revisão e implantar num ambiente.
- Máximo 5 revisões por API/API Product; revisões não editáveis; restore para voltar; pode ter revisões diferentes em gateways diferentes; pode implantar sem publicar.

## Versões
- Nova versão para mudar comportamento de API publicada com assinantes; normalmente implantada como protótipo.
- Default version: invoca sem versão na URL. Padrão false para APIs e TRUE para API Products.
- DevPortal mostra só a última versão; display_multiple_versions = true no deployment.toml.

## Endpoints
- Tipos: HTTP/REST, HTTP/SOAP, Service Endpoint (service catalog), Failover group, Load balance (round robin, faz failover), Dynamic (sequence no IN flow), Mock (JS do Synapse; só CREATED ou PRE-RELEASED), AWS Lambda.
- Endpoint security: Basic, Digest, OAuth 2.0.
- Recursos HTTP: GET POST PUT DELETE PATCH HEAD OPTIONS. Formato: OpenAPI.
- Visibilidade: Public, Restricted by role, Visible to my domain.

## Streaming
- Protocolos: WebSocket, WebSub (WebHook), SSE. Topics: Subscribe (servidor→cliente) e Publish (cliente→servidor). WS e SSE exigem conexão persistente.

## Políticas (API policies)
- Fluxos: Request, Response, Fault. Várias políticas por API ou por operação; a ordem é respeitada no gateway; atributos dinâmicos. Substituem as mediation policies (depreciadas).
- Common policy (global, só template, usada no nível de operação; na API só "View") vs API specific policy (View e Delete). Lista varia por tipo de gateway. Synapse (Regular Gateway): arquivo .j2 ou .xml.

## API Product / protótipo / bloqueio
- API Product: junta recursos de várias APIs; só APIs REST; aparece como entidade separada no DevPortal; default version TRUE.
- PRE-RELEASED (antes PROTOTYPED): não permite monetização; rótulo PRE-RELEASED no DevPortal; Mock Implementation (JS) antes do backend.
- Bloquear subscription: "production e sandbox" ou "só production" (sandbox continua). Cache do gateway (ligado por padrão) pode manter acesso ~15 min após bloquear. Para bloquear app/usuário/IP: request denylisting (deny policies).

## Segurança
- Autenticação: OAuth2 (JWT self-contained; opaque só para apps migradas), API Keys, Mutual SSL, Basic Auth. Vários Key Managers; admin configura no Admin Portal; dá para desligar KM por API no Publisher (Runtime → Application Level Security → Key Manager Configuration).
- Grant types: Password, Client Credentials, Authorization Code, Refresh Token, JWT, SAML Extension, Kerberos OAuth2, NTLM.
- API keys 4.7: API-bound (uma API), opacas, geradas no DevPortal sem falar com o KM; Production ou Sandbox; validação de subscription (se a API exige) + IP/referrer; APIs sem subscription aceitam API key sem aplicação; header `apikey` ou query param; regenerar revoga a anterior na hora e mantém associação; revogar pelo DevPortal (consumidor) ou Admin Portal (admin). Legacy API keys depreciadas no 4.7 (também opacas, subscription obrigatória). API key não é repassada ao backend: usar backend JWT.
- Mutual SSL: segurança de transporte, separada da de aplicação; desliga HTTP da API; certificado com alias e tier de throttling; Production ou Sandbox pelo certificado. Só mTLS: sem subscription, sem throttling de app/subscription, sem resource-level throttling, sem scopes. Header X-WSO2-CLIENT-CERTIFICATE quando TLS termina no LB; enable_client_validation (padrão true) em [apimgt.mutual_ssl]; certificate_header.
- Preciso marcar Mutual SSL ou OAuth2/Basic/API Key como mandatory, senão a autenticação é pulada. OAuth2 e Basic juntos: se OAuth2 falhar, tenta Basic.
- Token: expira em 60 min (3600 s) por padrão; timestamp_skew (recomenda 0 com relógios sincronizados). Endpoints: https://localhost:9443/oauth2/token e /oauth2/revoke (token_type_hint opcional). Revogação imediata no cache do gateway nativa com KM residente ou IS; terceiros precisam de listener.
- Persistência: JWT não persistido por padrão (cada pedido gera novo par access/refresh); opaque persiste (síncrono ou assíncrono).
- Scopes: amarram roles a recursos; shared scopes (criados antes, compartilhados no tenant; criar/editar só com apim:shared_scope_manage, por padrão só admin). Role de user store secundário: USERSTORE/role. Scope allowlisting: allowed_scopes no deployment.toml (ex.: openid, device_) sem validação de role.
- KMs terceiros: WSO2 IS 7, Keycloak, Asgardeo (novo 4.7), Okta, Auth0, Azure AD, PingFederate, ForgeRock, Custom, Global KM (só um, criado no Admin Portal do super tenant, token vale entre tenants). Vários KMs por tenant. Application configuration constraints (ex.: expiração máxima) validadas no DevPortal.

## Rate limiting
- Arquitetura: gateway publica eventos de requisição de forma assíncrona para o Traffic Manager (Siddhi); TM agrega contadores do cluster e publica throttle events via JMS topic; gateway cacheia condições e rejeita direto (429). Pode haver pequena folga (slippage) em rajadas.
- Níveis e padrões: Subscription (Bronze 1000/min, Silver 2000/min, Gold 5000/min, Unlimited; cota compartilhada por todos os usuários da app naquela API; tier Unauthenticated = 500, aplicado quando a autenticação do recurso é None). Application (10PerMin, 20PerMin, 50PerMin, Unlimited; total de todas as APIs da app; cota por access token/usuário). Advanced (API ou resource level, nunca os dois; 10KPerMin, 20KPerMin, 50KPerMin, Unlimited; condições por IP/faixa, header, JWT claim, query param). Custom (Siddhi, admin, global para todos os tenants; key template com resourceKey, userId, apiContext, apiVersion, appTenant, apiTenant, appId, clientIp). Backend throughput (Publisher → Runtime → Backend Throughput → Specify; production e sandbox separados). Deny policies (Admin Portal: API context com versão, application, IP, user; condição liga/desliga). Burst control (subscription e application; só contagem de requisições, não banda).
- Ordem de avaliação: 1 deny; 2 resource OU API level; 3 subscription; 4 burst da subscription; 5 application; 6 burst da application; 7 custom; 8 backend throughput. Excedeu qualquer um → 429 sem avaliar o resto.
- Contadores no TM: subscription, application, resource/API, custom. Contadores LOCAIS por nó: burst control e backend throughput (limite multiplica pelos nós: 10/s em 3 nós = até 30/s) — Redis para distribuído.
- Subscription policy: Request Count | Request Bandwidth | Event Count (Async: WebSocket, SSE, WebSub); unidade minuto a ano; burst; GraphQL max depth e max complexity; Stop On Quota Reach (marcado = 429; desmarcado = deixa passar); Billing plan Free/Commercial/Freemium (rótulo Free, Paid, Freemium no DevPortal); custom attributes; permissions por role. AsyncGold 50000 eventos/dia, AsyncSilver 25000/dia.
- Códigos 429: 900800 throttled out, 900802 resource, 900803 application, 900804 subscription, 900805 message blocked (deny), 900806 custom, 900807 burst/rate limit da subscription. 900801 hard limit = 503.
- Auth: 900901 invalid credentials (401; também token inativo), 900902 missing credentials (401), 900905 tipo de token errado (401), 900907 API bloqueada (401), 900909 subscription inativa (401), 900906 sem recurso correspondente (403!), 900908 resource forbidden (403), 900910 token não dá acesso ao recurso/scope (403), 900900 (500). Transporte: 101503 connection failed, 101504 timed out, 101505 closed, 101508 connect timeout.

## IA
- AI Gateway: modos LLM Gateway (interação direta com modelos) e MCP Gateway (APIs viram tools para agentes; JSON-RPC; host, client, servers).
- AI APIs: escolher AI Service Provider e versão. Provedores nativos: OpenAI, Azure OpenAI, AWS Bedrock, Anthropic, Google Gemini, Mistral AI, Azure AI Foundry; custom AI vendors.
- Multi-model routing via AI Policies: Model Round Robin, Model Weighted Round Robin, Model Failover, Intelligent Model Routing (4.7), Semantic Model Routing (4.7). Só UMA dessas por AI API, exceto Failover (várias, com primários diferentes). Load balancing e failover dentro do MESMO provedor. Pré-requisitos: lista de modelos no Admin Portal + endpoints com API key.
- Rate limiting de IA: subscription (Admin Portal, AI subscription policies) e backend (Publisher) com Request Count, Total Token Count, Prompt Token Count, Completion Token Count.
- Semantic caching (embeddings, threshold de similaridade, TTL). Guardrails: AWS Bedrock, Azure Content Safety, content length, JSON schema, regex, regex PII masking, semantic prompt, semantic tool filtering (4.7), sentence count, URL, word count. Prompt management: prompt template e prompt decorator. AI backend security (OAuth2, API key, custom).
- MCP server: criar a partir de API existente, de OpenAPI, ou proxy de MCP server existente; invocar via subscription e access token; MCP Playground.
- AI Assistants (3): Marketplace Assistant (achar APIs por descrição; respeita visibilidade/roles), Design Assistant (gerar/refinar spec), API Chat (testar recursos conversando). Padrão: serviços hospedados pela WSO2 (AI Subscription Portal ai-subscriptions.wso2.com, dados nos EUA); opção de self-hosted seguindo contrato OpenAPI, invocado via API Gateway; request property enricher.

## DevPortal e aplicações
- Aplicação pré-criada DefaultApplication (acesso ilimitado por padrão); desligar com "DisableDefaultApplicationCreation": true em Admin Portal → Settings → Advanced Configurations. Tier de app padrão na criação: 10PerMin (per token quota).
- Compartilhar apps: group ID = organização informada no cadastro; só o dono edita/apaga; trocar dono; GroupingExtractor (NewPostLoginExecutor; DefaultGroupIDExtractorImpl).
- SDKs gerados no DevPortal (aba SDKs; supported_languages no deployment.toml).
- Workflows (executor ApprovalWorkflowExecutor / WS executor; config no registry /_system/governance/apimgt/applicationdata/workflow-extensions.xml; tarefas em Admin Portal → Tasks; subscription fica ON_HOLD; publisher também pode aprovar subscriptions): application creation, application update, application key generation (registration), subscription creation, subscription deletion, subscription tier update, API state change, revision deployment, user signup. NÃO existe "API update workflow" (amostra oficial).
- Workflow customizado: estende org.wso2.carbon.apimgt.impl.workflow.WorkflowExecutor (execute, complete, getWorkflowType, getWorkflowDetails); JAR em repository/components/lib; em distribuído, vai no nó do Developer Portal; WorkflowException faz rollback.

## Gateway
- Classic Gateway: transport → message builder (pelo content type, converte para XML comum) → QoS handlers (segurança, rate limiting, transformações, analytics) → (backend) → message formatter → send. Pedido de token passa direto ao Key Manager. Validação de subscription em memória (desacopla do KM). Gera JWT para o backend. XACML. Não usar o gateway para integração (use Micro Integrator separado).
- Response caching: Publisher → API Configurations → Runtime → Response caching + timeout; usa o cache mediator; hash pela URI, headers de transporte e payload (HttpRequestHashGenerator, getDigest()); propriedades em repository/resources/api_templates/velocity_template.xml (maxMessageSize padrão ilimitado, maxSize).
- Threat protection: JSON (padrões 100: maxPropertyCount, maxStringLength, maxArrayElementCount, maxKeyLength, maxJsonDepth), XML, regex (SQL injection etc.), bot detection; via políticas.
- Federated gateways: AWS API Gateway (connector pré-empacotado; deploy e discover; OAuth via Lambda Authorizer), Azure API Management (deploy e discover), Kong (discover; Kubernetes e standalone), Envoy Gateway (discover). Modos: Read-Only (só descobre/importa) e Read-Write (deploy + discover). Custom gateway agent.
- Platform Gateway (4.7): Envoy, HTTP/2 e HTTP/3; registro de gateway, bottom-up API deployment.
- Gateway environments: Admin Portal → Gateways → Add Gateway Environment (name, display name, visibility, VHost OBRIGATÓRIO) ou deployment.toml (aparecem read-only no Admin Portal). Visibilidade por role ALLOW/DENY.
- Message tracing não recomendado em produção.

## Governança
- Artifact = API ou MCP Server. Ruleset = coleção de regras, nome único, ligado a um tipo (REST, Async, MCP), valida Definition (OpenAPI/AsyncAPI), Metadata ou Documentation; formato Spectral-like (YAML/JSON). Severidades: Error, Warn, Info. Por padrão QUALQUER severidade (até Info) viola a policy; severity-based compliance (desligado por padrão) deixa a policy escolher quais severidades contam. API compliant só se TODAS as policies forem satisfeitas.
- Policy = coleção de rulesets, nome único; anexada a labels (ou global). Quando: Create, Update, Deploy, Publish. Ação: Block (só em Publish e Deploy) ou Notify (dashboard de compliance).
- Rulesets padrão: WSO2 API Management Guidelines (Metadata, REST), WSO2 REST API Design Guidelines (Definition, REST), OWASP Top 10 (Definition, REST), WSO2 MCP Server Management Guidelines (MCP Metadata). Apagar default exige remover também o arquivo em repository/resources/governance/default-rulesets.
- MCP governance (4.7): modo síncrono ou assíncrono. Governança também por CLI (api-governance-cli-tool) e em CI/CD.

## apictl / CI-CD
- apictl: move APIs, API Products, Applications (e MCP servers, políticas comuns, rate limiting policies) entre ambientes; também Kubernetes (`apictl k8s ...`; --mode depreciado desde 4.0.0) e Micro Integrator (--mi). Config em ~/.wso2apictl/main_config.yaml (APICTL_CONFIG_DIR muda local).
- `apictl add env dev --apim https://localhost:9443` (ou --registration, --publisher, --devportal, --admin; --token opcional; derivados de --apim se omitidos). `apictl login dev -u admin -p admin` (ou --token). `apictl init Projeto --oas spec.yaml`. `apictl export api -n Nome -v 1.0.0 --rev N -e dev` (--latest; --preserve-status padrão true: sem ele exporta em CREATED). `apictl import api -f arquivo -e prod --params params.yaml --update` (--preserve-provider padrão true; --update padrão false; --rotate-revision apaga a mais antiga se bater o limite de 5; --skip-deployments só atualiza o working copy). deployment_environments.yaml no projeto → cria revisão e implanta; sem ele só atualiza o working copy. export apis/apps em lote. vcs init/status/deploy (GitOps). `apictl set api-logging`, `set correlation-logging`, `get keys`. Segredos: `apictl secret init` / encrypting-secrets (simétrico no 4.7).

## Administração, multitenancy, papéis
- Roles: admin (Admin Portal: workflows, throttling policies...), creator (cria/documenta APIs no Publisher), publisher (ciclo de vida, subscriptions, monetização, estatísticas), subscriber (DevPortal: descobre, assina, gera tokens). Internos padrão no mapeamento scope-role: Internal/creator, Internal/publisher, Internal/subscriber, Internal/analytics, Internal/devops (tenant-conf.json no registry /_system/config/apimgt/applicationdata/tenant-conf.json). Admin Portal → Settings → Scope Assignments para mapear roles customizadas.
- Usuários/roles pela Management Console (https://localhost:9443/carbon), admin/admin padrão.
- Multitenancy: super tenant (carbon.super) cria/vê/apaga tenants; URL /t/<tenant-domain>/; tenant inativo descarregado após 30 min (-Dtenant.idle.time); Lazy Loading padrão (Eager opcional).
- Publisher pode ficar em read-only mode.

## Monetização
- Interface extensível; implementação de exemplo: Stripe (wso2-am-stripe-plugin); tenant admin tem conta Stripe com connected accounts dos publishers; tabelas no WSO2AM_DB; Checkout hospedado na Stripe ativa a subscription. Planos fixos (cobrança automática por ciclo, sem publicar uso) ou usage-based (publicar dados de uso). Não monetiza API PRE-RELEASED. Billing plan Free/Commercial/Freemium.

## Analytics e observabilidade
- Analytics: Inbound (cliente↔proxy: apiContext, proxyResponseCode, apiType), Outbound (proxy↔backend: targetResponseCode, backendLatency, destination), AI (aiTokenUsage, vendorName, model, prompt/completion/totalTokens). Plataformas: Moesif (PADRÃO), ELK, OpenSearch, Datadog. MCP analytics no 4.7.
- Observabilidade: logs (correlation, HTTP access, audit, API logs, WebSocket), traces (OpenTracing, OpenTelemetry), métricas (JMX).
- Correlation logs: desligados por padrão; -DenableCorrelationLogs=true na inicialização ou DevOps REST API em runtime (se ligado pela propriedade, a API não desliga); arquivo repository/logs/correlation.log; header activityID (senão gera ID aleatório); custam desempenho.
- API logs (leves, por API, sem reiniciar; desligados por padrão): OFF, BASIC (context, resource, correlation ID, flow, IP, método, status), STANDARD (+headers), FULL (+payload). apictl set api-logging.
- CORS: global no deployment.toml (habilitado por padrão) e por API (requer o global habilitado).
- Backend JWT: gateway envia claims do usuário/app num JWT assinado no header X-JWT-Assertion ([apim.jwt]); claims http://wso2.org/claims/subscriber, applicationname, apicontext...; JWKS para validar.
- Schema validation (OpenAPI): handler swaggerSchemavalidator; request inválido → 400; response inválida → 500.

## Extensões
- Handlers padrão (ordem): APIMgtLatencyStatsHandler, CORSRequestHandler, APIStatusHandler, APIAuthenticationHandler, ThrottleHandler, APIMgtGoogleAnalyticsTrackingHandler, APIManagerExtensionHandler (último; único cuja posição pode mudar — "top"). Custom handler: estende org.apache.synapse.rest.AbstractHandler (handleRequest/handleResponse); JAR não-OSGi em repository/components/lib, OSGi em dropins; engajar em repository/resources/api_templates/velocity_template.xml (todas as APIs ou condição por API).
- Key Manager: interface KeyManager (DevPortal cria OAuth client; gateway valida token); custom KM connector; custom grant types; extending key/scope validation.
- DevPortal/Publisher: temas (override theme), login pages, i18n, banner/footer/home/rating/tag cloud on/off, self-signup on/off, reCAPTCHA; custom linters; custom validation engine.
- Workflows: ver seção DevPortal.

## Extras para questões
- Endpoint (Publisher, Advanced Endpoint Configuration): suspensão padrão 30 s quando o endpoint não responde; desligar suspensão = Initial Duration e Max Duration 0; failover endpoints: informar error codes e Initial Duration -1; timeout: Action Discard Message | Execute Fault Sequence (PADRÃO Execute Fault Sequence — diferente do MI); Retries Before Suspension, Retry Delay (ms).
- Publisher Access Control: "Restricted by roles" esconde a API de outros creators/publishers no Publisher; roles salvas em minúsculas (case-insensitive; -DcaseSensitiveRoleValidation=true); criador não-admin precisa ter pelo menos uma das roles; admin vê tudo; cache de roles do publisher ligado por padrão.
- Visibilidade Public inclui usuários anônimos; Visible to my domain só existe com multitenancy (não vale só com super tenant); REST API: PUBLIC, PRIVATE, RESTRICTED.
- Subscription availability (só aparece com tenants): current tenant only; all tenants; specific tenants (+ o atual).
- Desativar subscription: desmarcar TODOS os business plans → gateway não valida subscription; sem rate limiting de subscription NEM de application → aplicar advanced policies.
