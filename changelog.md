# Changelog - Saber Espírita (Expo)

Este documento registra todas as alterações relevantes do projeto a partir da versão 2.0.0.

## [2.0.24-ota.6] - 2026-12-15 (Blindagem de Histórico, Cache e Sincronização de Quizzes)

### Corrigido / Aprimorado

- **Histórico e Progresso de Quizzes (`quizApiService`, `FixHomeScreen`, `StandardQuizScreen`, `DailyQuizScreen`)**:
  - Eliminada a colisão entre registros legados de exercícios de aula (`LESSON`) e quizzes gerais (`GENERAL`) com o mesmo `subcategoryId` durante a mesclagem do histórico local, evitando o desmarcamento de quizzes concluídos e quedas na porcentagem das categorias.
  - Separado o espelho remoto confirmado (`quiz_remote_history_cache`) das pendências estritamente offline (`synced: false`), evitando que falhas temporárias de rede sobrescrevam o histórico válido ou que questões puladas (`selectedIndex: -1`) sejam contabilizadas como acerto no fallback local.
  - Padronizado o envio explícito de `quizType` (`"general"` / `"daily"`), a invalidação de `QUIZ_KEYS.history()`, a restrição do fallback da Home para registros `GENERAL`, a proteção contra quizzes diários sem questões e o padrão flat sem sombras/cores fixas no card de erro de `DailyQuizScreen`.
  - Atualizado `cacheConfig.buster` do React Query em `App.tsx` para invalidar apenas caches antigos de consultas (mantendo `auth-storage` intacto).

## [2.0.24-ota.5] - 2026-12-13 (Ajuste de microcopy no Mural de Preces)

### Aprimorado

- **Mural de Preces (`CreatePrayerRequestScreen`, `MyPrayersTab`, `NotificationsScreen`)**:
  - Substituído o rótulo do botão de confirmação dos modais de publicação de pedido e envio de gratidão de `"Amém"` para `"Assim Seja"`.

## [2.0.24-ota.4] - 2026-12-10 (Mural de Preces, Caderno de Vibrações e Evoluções de Estudo)

### Adicionado / Aprimorado

- **Mural de Preces e Caderno de Vibrações (`PrayerChainScreen`, `prayerChainApiService`, `usePrayerChain`, `vibrationNotebookStore`)**:
  - Implementado o novo recurso de Corrente / Mural de Preces integrado à aba Ore, com abas dedicadas para Comunidade, Minhas Preces e Caderno de Vibrações.
  - Adicionados fluxos completos de criação de pedidos, vibração e envio de palavras fraternas com lista compacta, auto-dismiss, auto-scroll no acervo e sincronização da prece diária do caderno.
  - Padronizados botões, avatares, microcopy, `BottomSheetMessage` e notificações internas do módulo.
- **Slides com Imagens e Experiência de Estudo (`SlideImageCard`, `ZoomableImage`, `LessonPlayer`, `CourseDetailsScreen`, `ComingSoonSection`)**:
  - Adicionada exibição de imagens didáticas nos slides das aulas com suporte a ampliação e correção do desaparecimento de imagens no Android.
  - Exibido o card "Antes de começar" (pré-requisitos) e restaurados os objetivos da série na tela de detalhes do curso.
  - Removidos mocks locais de cursos (incluindo *Nosso Lar*) para consumo direto dos dados reais da API.
  - Ajustados hierarquia tipográfica do player de aulas, degradê e descrição curta no card "Em breve", normalização de acentos em `difficultyLevel` e exibição/fallback da média de avaliações dos cursos.
- **Autenticação e Conversa (`authApiService`, `ChatScreen`)**:
  - Corrigido o envio de `deviceId` no login social com Apple.
  - Adicionado suporte a conversa premium.

## [2.0.24-ota.3] - 2026-11-14 (Gestão de Cursos em Rascunho e Perfil Pedagógico)

### Adicionado / Aprimorado

- **Controle de Acesso e Cursos em Rascunho (`useCourses`, `useIsAdmin`, `authStore`, `CourseCard`, `VerticalCourseCard`)**:
  - Implementada restrição de visibilidade para cursos com status `DRAFT` via TanStack Query, garantindo que cursos em desenvolvimento permaneçam 100% invisíveis para usuários comuns nas listagens públicas (Home, Catálogo, Explore por tema e Carrossel).
  - Criado o hook `useIsAdmin` no `authStore` para detecção reativa de privilégios de administrador.
  - Para administradores, os cursos em rascunho são identificados com o badge discreto `Rascunho` e navegação liberada para testes em tempo real diretamente com o banco de dados de produção.
  - Bloqueada a recuperação direta de detalhes de curso em rascunho (`useCourse`) por ID para usuários não autenticados como administrador.
- **Perfil Pedagógico e Design System de Cursos (`CourseCard`, `VerticalCourseCard`, `coursePedagogy`, `CourseDetailsScreen`)**:
  - Padronizado o badge reflexivo (`reflective`) no `CourseCard` seguindo rigorosamente os tokens do tema com fundo em 15% da cor primária (`${theme.colors.primary}15`), borda com opacidade da primária e texto temático, eliminando gradiente escuro e cores hardcoded fora da paleta.
  - Exibido o perfil pedagógico reflexivo no `VerticalCourseCard` e nos metadados detalhados de requisitos da série (`CourseDetailsScreen`).
  - Adicionado destaque condicional para cursos em breve (`COMING_SOON`) na tela inicial de estudos.
- **Aprimoramentos de Avaliação e Sincronização de Feedback (`CourseFeedbackBottomSheet`, `CourseCurriculumScreen`, `courseApiService`)**:
  - Implementada sincronização de status de avaliação com o backend no carregamento do currículo, prevenindo exibições redundantes do modal caso a avaliação já tenha sido realizada em outro dispositivo.
  - Adicionado texto de apoio e placeholder contextual dinâmico no bottom sheet de feedback para notas entre 1 e 3 estrelas.
  - Encerramento definitivo do ciclo de avaliação ao atingir 100% de conclusão da série.
- **Estabilidade do Pós-Deploy OTA (`sync-ota-fingerprints.js`)**:
  - Automatizada a resolução da versão do bundle a partir do `package.json`, eliminando strings manuais no script de sincronização com o Cloudflare D1.

## [2.0.24-ota.2] - 2026-11-08 (Resiliência Offline e Persistência MMKV)

### Adicionado / Aprimorado

- **Persistência Global de Cache em Disco (`PersistQueryClientProvider`, `queryPersister`, `App`)**:
  - Implementado adaptador síncrono ultra-rápido via MMKV integrado ao `createAsyncStoragePersister` do TanStack Query.
  - O cache de consultas do aplicativo agora é preservado no armazenamento local do aparelho por até 7 dias, eliminando telas em branco e garantindo navegação offline instantânea (0ms) mesmo ao fechar e reabrir o app sem internet.
- **Componentes Globais de UX Offline (`OfflineStateCard`, `OfflineStatusBanner`)**:
  - Criado o componente global `OfflineStateCard` com ilustração amigável, título contextual, descrição e botão "Tentar novamente" com loading para estados de erro sem dados locais.
  - Criado o componente `OfflineStatusBanner` para sinalizar de forma discreta no topo das seções quando o usuário está offline visualizando conteúdo recuperado do cache.
- **Telemetria e Rastreamento Centralizado de Compartilhamento (`sharing.ts`, Firebase Analytics, `statsApiService`)**:
  - Criado o pipeline centralizado `shareContent` em `src/utils/sharing.ts` cobrindo os 12 pontos de compartilhamento do aplicativo (orações, reflexões, gotas de sabedoria, pensamento diário, cursos, aulas, podcasts, meditações guiadas, termos do glossário, certificados, convite do app e chat assistente).
  - Integrado o evento oficial `share` do Firebase Analytics com metadados estruturados (`content_type`, `item_id`, `method`).
  - Sincronizado registro de telemetria no backend via `statsApiService.logEvent` para métricas consolidadas de viralidade e engajamento externo no painel de administração.
- **Tratamento Offline em Todas as Abas do Aplicativo**:
  - **Aba Fixe (`FixScreen`, `useQuiz`)**: Adicionados `placeholderData`, `retry: 2` e `staleTime`/`gcTime` em todas as queries de categorias e progresso. Quando offline sem dados, o `ListEmptyComponent` renderiza `OfflineStateCard`; quando houver dados em cache, exibe o `OfflineStatusBanner`.
  - **Aba Podcasts (`AllPodcastsScreen`, `usePodcasts`)**: Adicionado `OfflineStatusBanner` quando offline com cache e `OfflineStateCard` ao invés da mensagem ambígua "Nenhum episódio disponível" quando houver falha de rede.
  - **Aba Medite (`MeditateScreen`, `useFeaturedReflections`, `useFeaturedMeditations`, `useReflections`, `useMeditations`)**: Padronizados estados de erro com `OfflineStateCard` e `OfflineStatusBanner` nas seções de "Páginas do Saber" e "Meditação Guiada".
  - **Aba Ore (`WelcomingHero`, `TrendingPrayers`, `useSuggestedContent`, `useTrendingPrayers`)**: Adicionados tratamentos com reconexão amigável para preces recomendadas por humor e preces em alta dentro dos accordions.

## [2.0.24-ota.1] - 2026-11-07 (Resiliência Offline Inicial)

### Corrigido / Aprimorado

- **Resiliência Offline e Preservação de Cursos (`StudyScreen`, `OfflineCoursesCard`, `useCourses`, `courseApiService`)**:
  - Implementada preservação de cache no TanStack Query com `placeholderData` e `retry` para evitar que o catálogo de séries e o progresso do usuário sumam em caso de oscilação ou ausência de conexão.
  - Removido tratamento silencioso com retorno de array vazio no `courseApiService`, propagando erros de rede para a camada de queries.
  - Criado o componente `OfflineCoursesCard` com visual acolhedor e botão de tentar novamente quando não há dados em cache.
  - Adicionado banner informativo sutil no topo da tela de estudos quando o aplicativo opera offline exibindo conteúdo do cache local.
  - Aprimorado tratamento de erro e ação de refetch no catálogo de séries espirituais (`CoursesCatalogScreen`).

## [2.0.24-ota.1] - 2026-10-30 (Hot-Update)

### Corrigido / Aprimorado

- **Resiliência do Fluxo de Cadastro e Verificação de E-mail (`authStore`, `AuthNavigator`, `VerifyEmailScreen`, `RegisterScreen`)**:
  - Implementada persistência de `pendingVerificationEmail` no MMKV para retomar automaticamente a tela de confirmação de código (`VerifyEmailScreen`) caso o aplicativo seja reiniciado ou o sistema operacional libere memória ao alternar para o app de e-mail.
  - Criado helper de foco forçado (`focusOtpInput`) com ciclo `blur` + `focus` para garantir a reabertura do teclado virtual no Android ao retornar de outro aplicativo.
  - Adicionado suporte a colagem de código OTP com espaços e preenchimento automático (`textContentType="oneTimeCode"` e `autoComplete="one-time-code"`).
  - Adicionado atalho direto "Já tenho código de confirmação" na tela de cadastro para usuários que já iniciaram o registro.
- **Estabilidade do Boot e Deploy OTA (`sync-ota-fingerprints`, `AnimatedSplashScreen`, `App`)**:
  - Ajustado o script de pós-deploy OTA (`sync-ota-fingerprints.js`) para respeitar a flag de atualização forçada do bundle, evitando reloads intempestivos durante a navegação inicial do usuário.
  - Blindada a saída da `AnimatedSplashScreen` com fallback de segurança de 450ms e chamada idempotente garantida para dispositivos com configurações de acessibilidade de animações reduzidas.

## [2.0.24] - 2026-10-28 (Build 61)

### Adicionado / Aprimorado / Otimizado

- **Splash Animada e Fluidez de Inicialização (`AnimatedSplashScreen`, `App`, `TabNavigator`)**:
  - Implementada tela de abertura animada (`AnimatedSplashScreen`) com transição suave após o carregamento das fontes.
  - Desacoplada a inicialização do motor de áudio (`setupTrackPlayer`) e removido o bloqueio de inicialização do `HotUpdater` (`updateStrategy: "appVersion"`), reduzindo drasticamente o tempo de boot (TTI) e prevenindo ANRs.
  - Otimizada a rota inicial pós-onboarding para transição direta e fluida.
- **Migração de Assets para WebP e Padronização de Imagens (`expo-image`, `assets/images`)**:
  - Convertido todo o acervo de imagens estáticas (categorias de quiz, capas de meditação por dia da semana, estrelas de avaliação e placeholders) de PNG/JPEG para o formato **WebP**, reduzindo significativamente o tamanho do binário final.
  - Aplicados placeholders dedicados para orientação horizontal (`imgPhH.webp`) e vertical (`imgPhV.webp`) e padronizado o uso do `expo-image` com cache nativo em memória e disco.
  - Ajustada a margem de respiro (*safe zone*) do ícone adaptativo no Android.
- **Otimização do Glossário e UI (`useGlossaryTerms`, `GlossaryCard`, `DailyWisdomCard`)**:
  - Otimizada a indexação e filtragem de termos no Glossário Espírita para resposta instantânea na busca.
  - Atualizado o ícone de expansão de leitura completa para `Maximize2` no card de Gotas de Sabedoria.
- **Remoção do OneSignal e Arquitetura Nativa (`app.json`, `authStore`, `preferencesStore`, `AccountScreen`)**:
  - Removida a dependência e o plugin nativo do `react-native-onesignal` das configurações de build (iOS/Android), stores e tela de Conta.
  - Habilitada explicitamente a Nova Arquitetura (`newArchEnabled: true`) e consolidadas todas as evoluções das versões `2.0.23-ota.1` a `2.0.23-ota.4` (Fluxo de Acolhimento/Onboarding, Gotas de Sabedoria e Transparência Pedagógica) na base nativa.

## [2.0.23-ota.4] - 2026-10-26 (Hot-Update)

### Adicionado / Aprimorado

- **Expansão e Diversificação das Gotas de Sabedoria (`seed.json`, `DailyWisdomCard`, `DailyWisdomScreen`)**:
  - Ampliado o acervo de lições de sabedoria para 5 textos completos por momento da alma (paz, gratidão, consolo, força e iluminação), garantindo variedade reflexiva contínua.
  - Diversificados os autores espirituais pós-Kardec (Emmanuel, André Luiz, Joanna de Ângelis, Humberto de Campos e Meimei) via psicografia de Chico Xavier e Divaldo Franco.
  - Adicionado rastreamento analítico ao finalizar leituras de sabedoria (`wisdom_read_completed`).
- **Aprimoramentos de Experiência no Módulo Medite e Onboarding**:
  - Eliminado redirecionamento indevido pós-leitura e implementado controle de frequência para prompt de notificação diária.
  - Otimizado modal de conclusão do onboarding para `BottomSheetMessage` com botões padronizados do tema.

## [2.0.23-ota.3] - 2026-10-25 (Hot-Update)

### Adicionado / Aprimorado

- **Fluxo Integrado de Boas-Vindas e Acolhimento (`OnboardingFlowScreen`, `useOnboardingStore`)**:
  - Implementado questionário de acolhimento em 3 etapas de toque único para identificar o momento atual, o objetivo central e a disponibilidade diária de estudos.
  - Header ilustrado acolhedor com arte de Jesus, folha arredondada e logotipo suave na transição.
  - Entrega de vitória rápida ("Aha! Moment" < 90s) direcionando para Gotas de Sabedoria, Prece de Serenidade ou Primeira Lição.
  - Persistência híbrida no MMKV e sincronização automática com o backend (`PUT /api/v1/users/me/onboarding`).
- **Gotas de Sabedoria no Módulo Medite (`DailyWisdomCard`, `DailyWisdomScreen`)**:
  - Substituição do "Pensamento do Dia" por "Gotas de Sabedoria", conectado aos endpoints oficiais do backend (`dailyWisdomApiService`) com rotação determinística e seed offline empacotado.
  - Tela de leitura em tela cheia com capa retrátil, citação de destaque em Baskervville Itálico, barra `ReadingToolbar`, modal de preferências de leitura e botão de rodapé "FINALIZEI A LEITURA".
  - Inclusão da família tipográfica `Barlow` (`@expo-google-fonts/barlow`) com carregamento de fontes em runtime JS.
- **Equiparação e Sincronização do BottomSheet de Oração (`MoodSelectionBottomSheet`, `moodStore`)**:
  - Redesenhado o seletor de humor da oração para espelhar a estrutura e o design do `WisdomMomentBottomSheet`: fundo `theme.colors.card`, altura máxima de 80%, botão superior "X" de fechar e botão de restauração.
  - Estabelecida a sincronização bidirecional entre o humor do módulo Ore e os momentos da sabedoria do módulo Medite.

## [2.0.23-ota.2] - 2026-10-16 (Hot-Update)

### Aprimorado

- **Transparência Pedagógica e Metodologia de Cursos (`CourseDetailsScreen`, `ICourse`)**:
  - Implementado texto de apoio dinâmico na seção "Como vamos estudar" baseado no perfil da série (Reflexivo/Introdutório, Misto, Formativo/Aprofundado ou explícito via `pedagogicalProfile`).
  - Reformulada a mensagem explicativa do modal "Entenda nossa pedagogia" para esclarecer a intencionalidade didática e acolhedora dos diferentes formatos das 25 séries e o ritmo das pausas reflexivas (...).
  - Ajustado o modal `BottomSheetMessage` para limitar a altura em 82% da tela com rolagem vertical ativa (`BottomSheetScrollView`), alinhamento de texto à esquerda e espaçamento de linha confortável para telas de diversos tamanhos.
- **Progresso de Estudos no Currículo (`ProgressSummaryCard`)**:
  - Condicionada a barra de progresso de "Exercícios Completos" para ser exibida apenas em séries que contêm exercícios (`totalExercises > 0`), omitindo-a em cursos reflexivos e introdutórios para evitar a falsa impressão de conteúdo pendente.

## [2.0.23-ota.1] - 2026-10-10 (Hot-Update)

### Corrigido / Aprimorado

- **Preservação de Rolagem na Home Estude (`StudyScreen`, `ExploreByTheme`)**:
  - Migrada a estrutura da tela de `FlatList` com `ListHeaderComponent` dinâmico para `ScrollView` contínuo, preservando integralmente o scroll vertical ao navegar para o currículo de cursos e retornar.
  - Implementada `key` dinâmica e reset de rolagem com `ref` no carrossel de cursos ao alternar entre categorias ou termos de busca, garantindo exibição imediata das séries sem dependência de toque ou gesto.
  - Otimizada a revalidação de foco (`useFocusEffect`) para focar exclusivamente no progresso do usuário sem refetch desnecessário do catálogo de cursos.
- **Separação de Filtros Doutrinários (`ExploreByTheme`)**:
  - Separadas as categorias *O Livro dos Médiuns* (`LM`) e *O Céu e o Inferno* (`CI`), conferindo títulos, descrições e trilhas individuais para cada obra da Codificação.
- **Gestão de Séries do Catálogo (`courseApiService`)**:
  - Desativado temporariamente o mock da série premium *Nosso Lar — Estudo Guiado* para este release Over-The-Air.

## [2.0.23] - 2026-09-29 (Build 60)

### Otimizações e Conformidade Android (Google Play / Android Vitals)

- **Otimização de Código DEX e Ofuscação R8 (`app.json`, `expo-build-properties`)**:
  - Habilitados `enableProguardInReleaseBuilds` e `enableShrinkResourcesInReleaseBuilds` para builds de produção (AAB).
  - Incluídas regras de preservação ProGuard (`extraProguardRules`) para TurboModules, MMKV, Nitro Modules e SVGs, reduzindo o tamanho do binário e superando as exigências do Google Play Console.
- **Redução da Taxa de ANR e Otimização do Ciclo de Boot (`App`)**:
  - Removido o delay artificial síncrono de 500ms no carregamento inicial, liberando a interface imediatamente após a montagem das fontes.
  - Movida a inicialização e sincronização do OneSignal para `InteractionManager.runAfterInteractions`, executando em background sem bloquear a Main Thread.
  - Desativado o `LogLevel.Verbose` do OneSignal em ambiente de produção para evitar gargalos de I/O de disco no Android.
- **Consolidação de Recursos em Base Nativa**:
  - Integrados na compilação nativa os atalhos de chat do Sr. Allan e Guia Espiritual nos cabeçalhos das abas Estude e Medite, além dos aprimoramentos de privacidade em fóruns e certificados digitais emitidos nos últimos hot-updates (OTAs 1 a 4).

## [2.0.22-ota.4] - 2026-09-26 (Hot-Update)

### Adicionado

- **Atalho para o Chat "Pergunte ao Sr. Allan" no Topo da Home Estude (`StudyScreen`)**:
  - Adicionado botão circular de ação no cabeçalho com o ícone `Feather` (Pena), permitindo acesso instantâneo ao assistente de estudos.
  - Ordem otimizada de UX: `[Chat Sr. Allan] [Jornada / Nível] [Notificações]`, mantendo o sininho no canto externo como convenção de plataforma.
- **Atalho para o Chat "Converse com o Guia" no Topo da Home Medite (`MeditateScreen`)**:
  - Adicionado botão de atalho circular no cabeçalho com o ícone `Compass` (Bússola) para abertura rápida do chat de acolhimento emocional.

### Corrigido

- **Pergunta de Reflexão no Fórum de Discussão (`LessonForumScreen`, `CourseCurriculumScreen`, `lessonApiService`)**:
  - Corrigida a exibição da pergunta âncora de autoconhecimento no cabeçalho do fórum.
  - Implementada a normalização de perguntas de reflexão (`reflections`/`reflectionQuestions`) e fallback robusto para a 1ª pergunta da aula.
  - Repasse automático de `anchorQuestion` e `focusTag` ao navegar para o fórum a partir do currículo e do player.
- **Privacidade e Anonimato nas Notificações (`NotificationsScreen`, `LessonForumScreen`)**:
  - Blindada a privacidade de postagens anônimas no fórum: notificações agora exibem *"Um estudante anônimo comentou na aula..."*, evitando que nomes reais sejam expostos nas notificações de outros usuários.
- **Formatação do Primeiro Nome na Saudação da Home Estude (`StudyScreen`)**:
  - Ajustada a saudação para exibir apenas o primeiro nome do estudante (*"Olá, {firstName}!"*), mesmo para usuários cadastrados com nomes compostos.

## [2.0.22-ota.3] - 2026-09-25 (Hot-Update)

### Corrigido

- **Navegação e Conclusão de Leitura de Reflexões (`ReflectionScreen`)**:
  - Corrigido o erro de navegação (*"The action 'NAVIGATE' with payload {'name':'MeditateHome'} was not handled by any navigator"*) ao acionar o botão "Finalizei a Leitura".
  - Substituída a rota hardcoded por retorno dinâmico via `navigation.goBack()`, garantindo que o usuário retorne corretamente para a tela de onde veio (como a aba de Materiais Complementares de um curso, listagens ou home do Medite).

## [2.0.22-ota.2] - 2026-09-23 (Hot-Update)

### Aprimorado / Refatorado

- **Gerenciamento de Cache React Query (`App`)**:
  - Migrado o provedor de consultas de `PersistQueryClientProvider` (MMKV) para `QueryClientProvider` em memória, simplificando o ciclo de vida do cache e assegurando dados sempre atualizados entre sessões sem retenção residual de estado obsoleto.
- **Atualização Automática e Pull-to-Refresh em Subcategorias (`SubcategoriesScreen`)**:
  - Adicionado recarregamento automático (`useFocusEffect`) de subcategorias e progresso do usuário ao navegar ou retornar para a tela.
  - Implementado suporte a *pull-to-refresh* nativo via `RefreshControl` na listagem de subcategorias.

## [2.0.22-ota.1] - 2026-09-22 (Hot-Update)

### Corrigido / Aprimorado

- **Emissão e Compartilhamento de Certificados (`CourseCertificateScreen`, `userActivityApiService`, `sharing`)**:
  - Implementada a renderização real de PDF vetorial via `expo-print` utilizando o template canônico de certificados com selo digital e dados formatados.
  - Integrado o upload multipart do PDF gerado diretamente para o Cloudflare R2 / CDN (`certificates/{userId}/{courseId}/{certificateNumber}.pdf`), eliminando completamente o erro 404 ao abrir links compartilhados.
  - Suporte a compartilhamento nativo direto do arquivo PDF (`expo-sharing`) e links web validados no CDN do Saber Espírita.
  - Incrementado o *React Query Cache Buster* para `"1.0.10"`.

## [2.0.22] - 2026-09-21 (Build 59)

### Adicionado / Aprimorado / Corrigido

- **Notificações Push & OneSignal (`App`, `authStore`)**:
  - Unificado o App ID do OneSignal para gestão centralizada e multiplataforma (Android & iOS).
  - Implementada a sincronização imediata do usuário (`OneSignal.login(uid)`) na restauração automática de sessão via MMKV no boot do app, garantindo que o `External ID` e tags de preferências fiquem sempre sincronizados com o painel do OneSignal.
  - Adicionado diagnóstico detalhado em runtime do status de inscrição (`pushSubscription.id` e `optedIn`).
- **Sincronização Nativa & Fingerprint**:
  - Sincronizados os metadados e fingerprints nativos dos projetos Android (`versionCode: 59`, `versionName: 2.0.22`) e iOS (`buildNumber: 59`, `version: 2.0.22`) via prebuild limpo.

## [2.0.21] - 2026-09-18 (Build 58)

### Adicionado / Aprimorado

- **Materiais Complementares das Séries (`CourseMaterialsTab`, `BookletViewer`, `courseDetails`, `courseCurriculum`)**:
  - Implementada a exibição e consumo de materiais complementares da série com suporte integrado a Apostilas/E-books em PDF nativo (`react-native-pdf`, `react-native-blob-util`), Podcasts, Reflexões e Meditações.
  - Leitor de apostilas aprimorado com zoom interativo, visualizador de infográficos/páginas em tela cheia e barra de ferramentas de navegação rápida.
  - Exibição condicional da aba de materiais: tanto na tela de detalhes do curso quanto na tela de currículo/aulas, a aba **Materiais** só é exibida quando o curso possuir materiais cadastrados (`totalMaterials > 0`), garantindo uma interface coesa e sem abas vazias desnecessárias.
- **Assistentes de IA & Sessão Contínua (`useDeepSeekChat`, `chatApiService`, `types/chat`)**:
  - Implementado gerenciamento transparente de `conversationId` no hook `useDeepSeekChat`, persistindo o identificador de sessão nos fluxos síncronos e de streaming SSE com backend Spring Boot.
  - Reset inteligente de sessão ao limpar a conversa (`clearChat`), iniciando automaticamente um novo tópico limpo na próxima interação.
  - Tipagens e infraestrutura de histórico de conversas preparadas para o futuro painel Premium.
- **Cache Buster**:
  - Incrementado o *React Query Cache Buster* para `"1.0.9"` no `App.tsx` para sincronização limpa das novas propriedades de materiais nos cursos salvos em cache.

## [2.0.20-ota.3] - 2026-09-07 (Hot-Update)

### Corrigido

- **Conclusão de Aulas e Salvamento de Progresso (`LessonPlayerScreen`, `userActivityApiService`)**:
  - Sanitizados os identificadores de curso e aula (`courseId` e `lessonId`) com limpeza de espaços em branco residuais no envio para a API REST.
  - Aprimorada a detecção abrangente de visitantes no leitor de aula (`isGuest || !user?.uid`), exibindo adequadamente as orientações de conta sem disparar erros 401/403.
  - Implementado tratamento resiliente de erros na finalização de aulas com opções de **"Tentar Novamente"** e **"Sair Mesmo Assim"**, evitando que oscilações de conexão travem o aluno na tela.
  - Incrementado o *React Query Cache Buster* para `"1.0.8"` para sincronização limpa do progresso de estudos.

## [2.0.20-ota.2] - 2026-09-04 (Hot-Update)

### Corrigido

- **Cursos Encerrados / Legados no Carrossel (`Carousel/index.tsx`)**:
  - Desbloqueado o toque no botão dos cards de cursos com status `LEGACY` (ex: Iniciação à Doutrina), permitindo que novos usuários acessem os detalhes e sejam orientados sobre a substituição para *Entendendo o Espiritismo*, enquanto alunos já matriculados continuam concluindo seus estudos normalmente.
- **Upload de Fotos de Perfil e Avatares (`EditProfileBottomSheet`, `mediaApiService`, `apiClient`)**:
  - Otimizada a compressão nativa de imagem no ImagePicker (`quality: 0.6`) e ajustado o envio multipart no cliente para evitar conflitos de boundary e sobrecarga de rede.

## [2.0.20-ota.1] - 2026-09-03 (Hot-Update)

### Corrigido

- **Orações e Momento de Sintonia (`WelcomingHero`, `useSuggestedContent`)**:
  - Implementada busca resiliente e desvinculação de dependência de áudio no card "Para o seu Momento", garantindo carregamento imediato das orações sugeridas conforme o humor selecionado com feedback visual de carregamento.
- **Reflexões e Meditações em Destaque (`useFeaturedReflections`, `useFeaturedMeditations`)**:
  - Adicionado fallback gracioso nas listagens da aba Medite para exibir os textos e meditações mais recentes caso não haja itens marcados com flag estrita de destaque.
- **Favoritos (`favoritesApiService.ts`)**:
  - Integrados endpoints de toggle para orações e reflexões e normalização de listas de IDs favoritas no cliente.
- **Placar e Ranking da Comunidade (`LeaderboardScreen`, `useLeaderboard.ts`)**:
  - Estabilizada a exibição do card de posição fixa no rodapé exclusivamente para usuários fora do Top 100, eliminando oscilações e duplicações visuais para quem já se encontra entre os 100 melhores colocados.
  - Sincronizado o cálculo de colocação do usuário logado conforme o período ativo (Semana, Mês e Sempre).

## [2.0.20] - 2026-09-01 (Store Release)

### Adicionado / Corrigido

- **Captura e Sincronização de Avatar**:
  - Restabelecido o upload de foto de perfil (avatar) via Câmera e Galeria (`expo-image-picker`) no `EditProfileBottomSheet`, integrado com envio multipart para o Cloudflare R2 e backend Spring Boot.
  - Habilitada a renderização de avatares reais dos usuários no Pódio e na Lista de Ranking do Placar (`LeaderboardPodium` e `RankingList`).
  - Corrigida a extração da URL de foto no login social com Google (`picture` / `photo_url` nas claims OIDC e payload nativo).
- **Proteção e Estabilidade de Boot (`HotUpdaterFallback`)**:
  - Adicionado `fallbackComponent` no `HotUpdater.wrap` para evitar execuções paralelas ou flash de conteúdo de bundles legados durante a inicialização.

## [2.0.19-ota.10] - 2026-08-31 (Hot-Update)

### Adicionado

- **Migração Completa para API REST**: Desacoplamento integral do Firebase e transição para arquitetura REST conectada ao novo backend Spring Boot com persistência PostgreSQL e Cloudflare R2:
  - **Autenticação e Perfis (`authApiService.ts`, `userApiService.ts`)**: Suporte a tokens JWT, renovação automática via Refresh Token, inicialização de sessão com restauração segura via MMKV e captura de `deviceId`.
  - **Fluxos OTP (`EmailVerificationScreen`, `PasswordResetScreen`)**: Novas telas e validação por código de uso único (OTP) para verificação de e-mail e redefinição de senha.
  - **Módulos Integrados**: Serviços dedicados para Cursos, Aulas, Mídias, Exercícios, Quizzes, Histórico de Tentativas, Fórum & Reações, Orações, Meditações, Certificados, Favoritos, Notificações, Ranking, Telemetria e Uploads no Cloudflare R2.
- **Streaming de Chat com IA em Tempo Real (`chatApiService.ts`, `ChatScreen`)**: Implementado consumo incremental de tokens via `XMLHttpRequest onprogress` / Server-Sent Events (SSE) para respostas fluidas dos assistentes com prompts centralizados no backend e histórico isolado por usuário.
- **Persistência de Slides de Aula (`LessonViewerScreen`, `useLessonProgress`)**: Salva e restaura o slide atual no armazenamento local ao navegar, adicionando badges visuais "Em Andamento" com cor laranja e indicador de progresso, além de evitar auto-conclusão prematura ao apenas abrir a aula.
- **Avatares no Placar e Perfil (`LeaderboardScreen`, `AccountHeader`)**: Renderização e sincronização do avatar do usuário no ranking global e cabeçalho da conta, incluindo coroa para o 1º colocado e virtualização de lista (Top 100).

### Alterado / Otimizado

- **Deduplicação de Requisições e Políticas de Cache (`React Query` + `MMKV`)**:
  - **Cursos e Currículo (`useCourses.ts`, `useLessons.ts`)**: Eliminadas requisições triplicadas de cursos em destaque e removido prefetch desnecessário de aulas no currículo.
  - **Progresso de Cursos (`useCourseProgress.ts`, `useAllCoursesProgress.ts`)**: Unificadas e deduplicadas consultas de progresso com revalidação automática ao focar na tela (`useFocusEffect`).
  - **Desafio Diário (`quizApiService.ts`, `useDailyChallenge.ts`)**: Migrado para endpoint dedicado (`GET /quizzes/daily/stats`), eliminando o download integral do histórico de tentativas.
  - **Aba Fixe & Quizzes (`useQuiz.ts`, `FixScreen`)**: Adicionados refetch automático ao alternar abas, persistência local em MMKV do histórico e controle rigoroso de expiração de cache.
  - **Listagens Gerais**: Adicionado suporte a _Pull-to-Refresh_ nas telas de cursos, meditações e orações.
- **Central de Notificações (`useNotifications.ts`)**: Eliminada requisição duplicada no momento do login e padronizada a formatação de datas em formato pt-BR.
- **Limpeza de Código e Descontinuação de Legados**: Removidos diretórios obsoletos de serviços legados, mocks e imports inutilizados em telas, hooks e componentes.

### Corrigido

- **Gerenciamento de Áudio e Players (`playerStore.ts`, `useAudioPlayer.ts`)**: Correção no ciclo de vida dos players de áudio (reset de estado ao sair da tela e limpeza de cache de URLs reproduzidas).
- **Fórum de Lições (`forumApiService.ts`, `LessonForum`)**: Corrigida a paginação (base 0) e desserialização de payloads de comentários e reações da comunidade.
- **Normalização Defensiva de Quizzes (`quizService.ts`, `QuizScreen`)**: Tratamento robusto para vincular subcategorias a partir de slugs/nomes legíveis e prevenção de chamadas a rotas inexistentes.
- **Barra de Busca do Glossário (`GlossaryScreen`)**: Corrigido loop de renderização ao digitar na busca e restaurado o cabeçalho fixo (_sticky header_) original com suporte a múltiplos formatos de sinônimos.
- **Filtro de Orações em Alta (`prayerApiService.ts`, `TrendingPrayers`)**: Tratamento seguro de tags em reflexões como array e exibição exclusiva de contagens positivas.

## [2.0.19-ota.9] - 2026-08-05 (Hot-Update)

### Alterado / Otimizado / Corrigido

- **Otimização e Prefetch de Imagens de Capa (`imagePrefetch.ts`, `HeroHeader`, `Carousel`, `CourseCard`)**: Implementado mecanismo de pré-carregamento automático em lote (`Image.prefetch`) nas listagens de Podcasts, Meditações, Cursos e Home de Estudos, combinado com a política de cache nativo em memória/disco (`cachePolicy="memory-disk"`) nos componentes de capa (`HeroHeader`, `CarouselItem`, `CourseCard`), eliminando a espera de carregamento e a exibição de placeholders ao abrir players ou detalhes.
- **Utilitário Deduplicador Global (`imagePrefetch.ts`)**: Criado utilitário com `Set` em memória para garantir que nenhuma URL de capa seja solicitada ao Expo Image mais de uma vez por sessão, evitando chamadas repetidas ou re-renders no React.

## [2.0.19-ota.8] - 2026-07-31 (Hot-Update)

### Alterado / Otimizado / Corrigido

- **Estratégia de Cache do Módulo de Cursos (`useLessons.ts`, `useCourseProgress.ts`, `useAllCoursesProgress.ts`)**: Ajustado o `staleTime` para 15 minutos com revalidação transparente em background, mantendo a leitura preferencial `Cache-First` (`getDocFromCache` / `getDocsFromCache`) no Firestore (0 leituras cobradas na navegação normal).
- **Migração do Verdade ou Mentira para React Query (`useTruthOrFalse.ts`, `home/index.tsx`, `question/index.tsx`)**: Criados os hooks `useTruthOrFalseHomeData()` e `useSaveTruthOrFalseResponse()`, substituindo a recarga por `useFocusEffect` + `useState(loading)` por carregamento instantâneo via MMKV sem a exibição de spinners.
- **Limitação de Leitura de Avaliações (`courseFeedbackService.ts`)**: Ajustada a trava máxima de busca da nota média de cursos para `.limit(30)`, otimizando o consumo de documentos no Firestore.

## [2.0.19-ota.7] - 2026-07-30 (Hot-Update)

### Alterado / Otimizado

- **Incremento Atômico de Pontuação (`quizService.ts`)**: Adicionada a função `incrementUserScore()` utilizando `increment()` do Firestore. Pontuação atualizada de forma atômica com 0 leituras de histórico.
- **Invalidação do Placar Pós-Quiz (`leaderboardService.ts`)**: Implementada a função `clearLeaderboardCache()` acionada automaticamente ao concluir qualquer quiz, garantindo a atualização instantânea do Placar.
- **Cache de Banimento de Dispositivo (`deviceBlockService.ts`)**: Adicionado cache MMKV de 1 hora para a checagem de dispositivos autorizados, mantendo o bloqueio de aparelhos banidos funcionando de forma instantânea e offline.
- **Avaliação de Cursos (`courseFeedbackService.ts`)**: Adicionado o limite `.limit(50)` e cache MMKV da média de notas por curso com TTL de 1 hora.
- **Estabilização de Atividade do Usuário (`useUserActivity.ts`)**: Utilizado `useRef` para `lastSeenUpdate` para impedir a remontagem dos listeners do `AppState`. Otimizado `updateLastSeen` no `userService.ts` para gravar exclusivamente `lastSeenAt`.
- **Deduplicação do Desafio Diário (`quizService.ts`)**: Extraída a função `calculateStreakFromDates` para reutilizar as datas já consultadas no `getDailyChallengeStats`, reduzindo 1 query por chamada.
- **Cache de Controle de Versão de Loja (`versionControlService.ts`)**: Adicionado cache em MMKV com TTL de 24 horas para o status de versão e modo de manutenção do app.
- **Caches de Categorias e Quizzes (`useQuiz.ts`)**: Adicionado `staleTime: 24 horas` para categorias/subcategorias e `staleTime: 15 minutos` em estatísticas e progresso do usuário.
- **Substituição de Listener Permanente (`useNotifications.ts`)**: Migrado o hook `useHasUnreadNotifications` de `onSnapshot` para React Query `useQuery` com cache de 5 minutos, eliminando conexões em tempo real abertas na raiz do app.

## [2.0.19-ota.6] - 2026-07-24 (Hot-Update)

### Alterado

- **Otimização de Leituras no Leaderboard (`useLeaderboard.ts`)**: Adicionados `staleTime: 15 minutos`, `gcTime: 1 hora` e `refetchOnMount: false` na query `useCurrentUserScore()`, eliminando buscas repetidas da pontuação do usuário ao navegar pelas abas do aplicativo.
- **Estratégia Cache-First em Respostas de V ou F (`truthOrFalseService.ts`)**: Atualizada a função `getAllResponses()` para priorizar leitura do cache local (`getDocsFromCache`) com fallback seguro para o servidor, evitando requisições desnecessárias de todo o histórico do usuário a cada recálculo de estatísticas.
- **Cache de Orações em Alta (`prayerService.ts`)**: Implementado cache em memória (`trendingPrayersCache`) com TTL de 15 minutos na função `getTrendingPrayers()`, eliminando buscas repetidas de 100 documentos na coleção `prayer_logs` a cada abertura do card.
- **Refinamento de Invalidações no Progresso (`useCourseProgress.ts`)**: Removida a invalidação global da chave `allCoursesProgress` dentro do mutador `useTouchCourseAccess()`, evitando refetches em massa de todos os progressos do usuário em acessos simples.
- **Exibição Dinâmica de Versão OTA na Tela Conta (`constants.ts`)**: Atualizado `constants.ts` para ler a versão prioritariamente a partir do `package.json`, garantindo que versões OTA (Hot-Update) sejam exibidas com precisão no rodapé da tela Conta.

## [2.0.19-ota.5] - 2026-07-22 (Hot-Update)

### Alterado

- **Desnormalização de Reações no Fórum (Eliminação de N+1 reads)**: Atualizada a listagem de comentários em `getForumCommentsPage` (`forumService.ts`) para ler o status da reação do usuário atual (`myReaction`) diretamente do campo desnormalizado `userReactions` do documento de comentário. Removida a query síncrona paralela em loop que fazia N consultas extras por paginação.
- **Desnormalização de Curso no Progresso (`useLastAccessedCourse`)**: Otimizado o hook de último curso acessado para ler o título e dados do curso e aula diretamente do documento de progresso do usuário desnormalizado no Firestore, evitando 2 leituras em cascata no servidor no cold start da tela inicial (com fallback seguro e retroativo se ausente).
- **Estratégia Cache-First no Progresso (`useCourseProgress`)**: Atualizado para ler o progresso do usuário via `getDocFromCache` com fallback para `getDocFromServer`, além de setar `refetchOnMount: false` e `gcTime` de 7 dias, eliminando leituras repetidas de rede ao navegar entre detalhes, currículo, player de vídeo e certificado.
- **Otimização de staleTime e refetch nos Hooks do Fórum**:
  - `useCommunityProgress`: `refetchOnMount: false` e `staleTime: 30 minutos`.
  - `useForumHasNewComments`: `refetchOnMount: false` e `staleTime: 10 minutos`.
  - `useLessonForumComments`: `refetchOnMount: false` e `staleTime: 10 minutos`.
- **Aumento de Limite no Carrossel da Home**: Elevado o limite de exibição de cursos em destaque na home estude de 5 para 20 no `courseService.ts`, permitindo listar a grade completa de cursos cadastrados.

## [2.0.19-ota.4] - 2026-07-21 (Hot-Update)

### Corrigido

- **Invalidação Forçada de Cache Persistido (MMKV)**: Incrementado o parâmetro `buster` do `PersistQueryClientProvider` para `"1.0.4"` no `App.tsx`. Força a limpeza e descarte do cache antigo do React Query gravado no MMKV do aparelho ao carregar o pacote OTA, garantindo que as novas queries de cursos sejam re-executadas com a correção de IDs.

## [2.0.19-ota.3] - 2026-07-21 (Hot-Update)

### Corrigido

- **Referência e Navegação de Cursos (Firestore)**: Correção crítica na priorização de resolução do `id` do documento (`{ ...doc.data(), id: doc.id }`) no `courseService.ts` e na indexação de progresso em `useAllCoursesProgress.ts`. Restaurado o status real dos botões do carrossel ("CONTINUAR", "CONCLUÍDO") e corrigido o erro de navegação "Série espiritual não encontrada".

## [2.0.19-ota.2] - 2026-07-21 (Hot-Update)

### Alterado

- **Otimização do Progresso de Cursos (Firestore)**: Implementada trava de frequência local (_throttle_ de 15 minutos) na função `touchCourseAccess` (`progressService.ts`) para zerar chamadas de rede e gravações de timestamp redundantes no banco de dados durante a navegação entre aulas.

## [2.0.19-ota.1] - 2026-07-20 (Hot-Update)

### Adicionado / Corrigido

- **Primeira Atualização OTA (Hot-Update)**: Deploy inicial via infraestrutura Cloudflare contendo as otimizações de queries nos módulos Estude/Medite e correções operacionais.

## [2.0.19] - 2026-07-19

### Adicionado

- **Hot-Update via Cloudflare**: Integração com a infraestrutura de hot-update (`hot-updater`) para permitir atualizações over-the-air (OTA) rápidas nas plataformas iOS e Android.
- **Reporte de Questões**: Novo fluxo que permite aos usuários reportarem erros ou problemas nas questões do quiz por meio do componente `ReportQuestionBottomSheet`.
- **Canal de Suporte Preventivo**: Adicionado aviso informativo e canal direto de suporte na tela de exclusão de conta para auxiliar o usuário antes da remoção definitiva dos dados.

### Alterado

- **Otimização de Consultas (Firestore)**: Refatoração estrutural de queries nos módulos **Estude** e **Medite** para otimizar a performance e reduzir drasticamente a leitura do banco de dados Firestore.
- **Padronização de Notificações**: Padronização das cores dos ícones de notificações com o tema primário do aplicativo.

### Corrigido

- **Rotina de Leaderboard**: Ajustes e correções na rotina de atualização e sincronização do placar global.
- **Ranque de Cursos**: Correção de bug no cálculo e na exibição do ranque de cursos no painel de desempenho do usuário.
- **Contagem de Orações**: Correções no serviço `prayerService` relacionadas à persistência e incremento de contagem de orações.
- **Estabilidade no Roteamento do Analytics**: Ajuste de fluxo no `RootNavigator` para melhorar o rastreamento analítico das telas.

## [2.0.18] - 2026-07-06

### Adicionado

- **Módulo de Podcasts**: Lançamento da funcionalidade de podcasts no aplicativo, trazendo uma nova aba para visualização de episódios e player de áudio dedicado (`podcast-player`).
- **Integração com Firebase & Queries**: Criação do serviço `podcastService` integrado ao Firestore e hook `usePodcasts` para sincronização em tempo real de novos episódios.
- **Estado Global de Áudio**: Implementação da store global `podcastPlayerStore` para controle fluido do player, permitindo navegar pelo app enquanto ouve.
- **Componente ContentSheet**: Introdução de novo componente reutilizável para exibição elegante de metadados e conteúdos detalhados.

### Alterado

- **HeroHeader Compartilhado**: Refatoração completa e centralização do `HeroHeader` (utilizado nas telas de Detalhes de Curso, Meditação e Podcasts), com otimização no pré-carregamento e priorização de imagens para eliminar telas cinzas vazias.
- **Unificação dos Players de Áudio**: Sincronização e refatoração arquitetural entre o player de meditações guiadas e o de podcasts para consistência visual e funcional.
- **Tela de Detalhes de Curso**: Ajustes no layout de ementa, migrando o cabeçalho para o novo `HeroHeader` compartilhado.
- **Atualização de Builds (v2.0.18 / Build 53)**: Incremento e sincronização das versões de release no `package.json`, `app.json`, `build.gradle` (Android) e arquivos do Xcode/OneSignal (iOS).

### Corrigido

- **Persistência de Device IDs**: Correção de fluxo crítico forçando o registro dos identificadores únicos de segurança do aparelho (`deviceIds`) na inicialização fria do aplicativo.
- **Estabilidade do Carousel e Cards**: Ajustes de layout, dimensões e pisca-pisca na renderização dos cards de cursos, de áudio ambiente e no componente de carrossel.
- **Fórum de Lições**: Correção de quebra de layout e melhorias de usabilidade no componente `LessonForum`.

## [2.0.17] - 2026-07-04

### Adicionado

- **Bloqueio por Dispositivo (Banimento na Raiz)**: Implementado sistema de suspensão de acesso de segurança máxima a nível de hardware.
- **Identificadores Múltiplos**: Captura paralela de `secureDeviceId` (armazenado de forma persistente no Keychain no iOS), `androidId` (Android) e `iosIdfv` (iOS) para validação de banimento e prevenção contra burlas por desinstalação/reinstalação.
- **Cache Offline (Bypass Protection)**: Mecanismo de persistência local (MMKV) que mantém o bloqueio do aparelho ativo instantaneamente mesmo sem conexão de rede.
- **Tela de Acesso Suspenso**: Nova interface para dispositivos bloqueados, com suporte integrado a envio de e-mail e exibição de código de referência por meio do componente customizado `BottomSheetMessage`.

### Alterado

- **Termo de Uso**: Atualizado o Termo de Uso para incluir informações sobre bloqueio por dispositivo e penalidades por uso indevido.

## [2.0.16] - 2026-05-30

### Adicionado

- **Avaliação de Cursos**: Passamos a exibir a nota de avaliação média diretamente nos cards de cursos na tela inicial.
- **Ementa do Curso**: Adicionados novos campos informativos na tela de detalhes do curso, incluindo indicadores do fórum e a nota de avaliação.

### Alterado

- **Transição de Cursos**: Encerramento do curso "Introdução à Doutrina", com redirecionamento de estudo para a nova série "Entendendo o Espiritismo".
- **UI/UX**: Ajustes gerais na interface de usuário, incluindo a aplicação de transparência no badge de nota dos cards Populares, o que garante melhor contraste e harmonia com imagens de capa variadas.

## [2.0.15] - 2026-05-27

### Alterado

- Atualizações de segurança de rotina nos nossos servidores.

### Corrigido

- Melhorias de estabilidade e correções de bugs internos.

## [2.0.14] - 2026-05-25

### Adicionado

- **Fórum da Aula**: Novo sistema completo de Fórum de Discussão integrado ao player de lições (`LessonForum`), com suporte a comentários, respostas encadeadas e controle de exibição de conteúdo.
- **Reações no Fórum**: Sistema interativo de reações para os comentários dos alunos (_me_tocou_, _aprendi_algo_, _quero_refletir_, _gratidao_, _luz_), atualizando estatísticas de progresso comunitário do autor e do reagente.
- **Central de Notificações**: Nova tela de Notificações no aplicativo (`NotificationsScreen`) com paginação e sincronização em tempo real de reações recebidas, respostas em threads seguidas e transmissões gerais da administração (`admin_broadcast`).
- **Nível da Comunidade & Jornada**: Introdução do progresso de engajamento da comunidade espiritual com modal de evolução de nível (`CommunityLevelUpModal`) e painéis visuais informativos (`JourneyBottomSheet` e `CommunityLevelInfoBottomSheet`).
- **Privacidade (Exclusão de Conta com Motivo)**: Novo fluxo de exclusão definitiva da conta diretamente na tela de configurações, integrando a coleta de motivos específicos do ecossistema do app e a gravação de logs estruturados de desligamento na coleção `deleted_users_logs` no Firestore.

### Alterado

- **Player de Lição**: Integração do botão flutuante de ações rápidas (`LessonActionsFAB`), facilitando o acesso instantâneo ao Fórum da aula a partir da lição atual.
- **Currículo do Curso**: Otimização do design da tela de currículo e inclusão de prefetch automático em segundo plano das próximas 3 aulas para otimizar o carregamento.
- **Cabeçalho de Perfil**: Refatoração do `AccountHeader` para exibição dinâmica e harmoniosa das informações de nível comunitário, barra de progresso de experiência e avatar do usuário.

### Corrigido

- **Sincronização de Notificações**: Correções no fluxo de leitura em lote (`markAllNotificationsRead`) e nos estilos da listagem de notificações.
- **Ajustes de UI**: Correção de sobreposição de elementos visuais na tela de currículo do curso e alinhamento dos botões flutuantes.

## [2.0.13] - 2026-04-29

### Adicionado

- **Meu Desempenho**: Nova tela dedicada às estatísticas dos quizzes gerais, centralizando o histórico e evolução do usuário.
- **Estatísticas Detalhadas**: Implementação de métricas de desempenho para o **Desafio Diário** e o módulo **Verdade ou Mentira**.
- **Retenção de Usuários**: Sistema automatizado para monitoramento de atividade (`lastSeenAt`) com notificações de reengajamento após 6 e 11 meses de inatividade.

### Alterado

- **Módulo Fixe (Refatoração)**: Reformulação completa da interface da tela Fixe para integrar as novas estatísticas e melhorar o fluxo de revisão.
- **Navegação**: Refatoração da navegação do Desafio Diário e integração aprimorada com a tela inicial.
- **Módulo Ore**: Refatoração da arquitetura do player de áudio ambiente, migrando de estado global para local para maior estabilidade.

### Corrigido

- **Player de Áudio**: Estabilização do motor de áudio no iOS e Android, corrigindo bugs de interrupção.
- **Quizzes**: Ajustes finos na lógica de progresso e interface dos quizzes.

## [2.0.12] - 2026-04-17

### Adicionado

- **UX/Privacidade**: Nova funcionalidade de edição de nome/apelido integrada diretamente ao Placar, permitindo que o usuário personalize sua exibição pública para evitar constrangimentos.
- **Dicas Contextuais**: Sistema de banners informativos e removíveis (via MMKV) para educar o usuário sobre funcionalidades de personalização no momento em que são necessárias.

### Alterado

- **Módulo Ore (Refatoração)**: Reformulação completa da experiência de oração:
  - Novo seletor de humor ("Humor de Agora") com ícones dinâmicos.
  - Seção "Para o seu Momento" com curadoria de orações.
  - Integração aprimorada com "Ajuda para Orar" (Chat IA).
  - Listagem de "Orações em Alta" (Top 5 mais lidas pela comunidade).
  - Nova interface para listagem geral de orações.
- **Home Estude**: Implementação de animações fluidas no carrossel de cursos para uma navegação mais moderna e agradável.
- **Compartilhamento**: Padronização global das mensagens compartilhadas, incluindo agora links diretos para download na Play Store e App Store, além de títulos contextualizados para cada tipo de chat (Apoio Emocional vs. Esclarecimento Doutrinário).

### Corrigido

- **Player de Música**: Novo motor de áudio para orações e meditações, corrigindo bugs de interrupção e melhorando a estabilidade da reprodução.
- **Navegação**: Correção de bug que exibia a barra de abas inferior indevidamente durante conversas no chat emocional.

## [2.0.11] - 2026-04-02

### Adicionado

- **Login Social**: Adicionado login social com Google e Apple.

### Corrigido

- Travamento na tela de quiz quandoo feedback auditivo era executado.
- **Autenticação Google (Android):** Resolvido o erro de login em produção através da sincronização do SHA-1 da "Chave de Assinatura do Google Play" no Firebase Console.
- **Conflitos de SHA-1:** Identificação e limpeza de IDs de cliente OAuth 2.0 duplicados no Google Cloud Console que impediam o registro de novas chaves.
- **Configuração de Ambiente:** Atualização dos IDs de cliente (Web, Android e iOS) no arquivo `.env` para refletir as novas credenciais gerenciadas pelo Google Service.

### Alterado

- **Google Sign-in:** Adicionada a flag `offlineAccess: true` na configuração do GoogleSignin para garantir a consistência de tokens em diferentes estados de rede.
- **Fluxo de Release:** Sincronização dos arquivos `google-services.json` entre a pasta de desenvolvimento (`dev/configs/`) e a pasta nativa do Android para evitar regressões durante o `expo prebuild`.

## [2.0.10] - 2026-03-30

### Adicionado

- **Glossário Contextual**: Links interativos dentro dos slides das lições que abrem definições em `BottomSheetModal`.
- **Chat com IA**: Integração do "Sr. Allan" ao final das aulas para suporte pedagógico imediato.
- **UI de Cursos**: Modernização do carrossel de cursos com novos estados de interação ("Iniciar", "Continuar", "Concluído") e efeitos visuais.

### Melhorado

- **Acessibilidade**: Nova estilização de termos técnicos em lições (sublinhado tracejado) para reduzir a poluição visual.
- **Navegação**: Barra de busca fixa (sticky) na tela de "Textos para Reflexão", seguindo o padrão de usabilidade do Glossário.
- **Padronização**: Refatoração global de modais (`BottomSheets`) para garantir coerência visual em todo o módulo de estudo.

### Corrigido

- **Quiz**: Resolução de travamento de interface após a conclusão de exercícios e correção na sincronização de progresso.

## [2.0.9] - 2026-03-22

### Adicionado

- **Medita**: Recurso de "Favoritos" para meditações guiadas com sincronização em tempo real via Firebase.
- **Ore**: Listagem de orações favoritas e novos emblemas (badges) "NOVO" para conteúdos recentes (15 dias).
- **Pedagogia**: Implementação de novos títulos amigáveis e envolventes para as lições do curso.
- **Metodologia**: Adicionada seção de metodologia de aprendizagem ativa nos detalhes do curso.

## [2.0.8] - 2026-03-10

### Adicionado

- **UX**: Restauração automática da posição do scroll ao retornar para a tela de currículo do curso.
- **UI**: Ícone de aviso (_warning_) para exercícios realizados com nota abaixo da média (7.0).

### Corrigido

- **Navegação**: Correção de bug no scroll do currículo que perdia a posição ao trocar de aba.
- **Quiz**: Correção de erro de _runtime_ (undefined) ao salvar progresso de exercícios em condições específicas.
- **Dados**: Ajuste na formatação de campos de Timestamp no Firestore para garantir compatibilidade entre plataformas.

## [2.0.7] - 2026-03-02

### Adicionado

- **Avaliações**: Implementação do sistema de avaliação de cursos (estrelas e feedback textual).
- **UX**: Fluxo proativo de avaliação (aparece automaticamente ao atingir 40% e 75% de progresso).
- **Segurança**: Bloqueio de emails e domínios específicos no campo de "Apelido" para evitar spam e identificação indevida.
- **Analytics**: Integração completa de rastreamento de visitantes e unificação de fuso horário (São Paulo) para relatórios consistentes.

### Corrigido

- **Ranking**: Reversão do nível padrão para 0 e correção na lógica de reset semanal do placar global.

## [2.0.5] - 2026-02-15

### Adicionado

- **Acesso Visitante**: Implementação de modo de degustação para usuários não autenticados.
- **Verificação**: Fluxo de verificação de email pós-cadastro para garantir integridade da base de usuários.
- **Marketing**: Adição de documentação oficial de marketing e planos de gamificação (Roadmap 1.5).

### Corrigido

- **Push Notifications**: Correção de loop de permissões e entrega de notificações em background no Android.

## [2.0.1] - 2026-02-05

### Adicionado

- **Meditação Guiada**: Lançamento do novo módulo "Medite" com player dedicado.
- **Offline**: Implementação de cache de áudio inteligente para permitir ouvir meditações sem internet.
- **Objetivos**: Novo sistema de metas e objetivos semanais para incentivar o estudo contínuo.

### Melhorado

- **Performance**: Otimização no carregamento de imagens pesadas através de pré-renderização e compressão MMKV.

## [2.0.0] - 2025-12-26

### Adicionado

- **V2 Core**: Migração completa para a arquitetura V2 (Expo Router + MMKV).
- **Estudo**: Nova interface de currículo sequencial, suporte a slides interativos e sistema de reflexão.
- **Cursos**: Lançamento do catálogo dinâmico de cursos iniciando com "O Evangelho Segundo o Espiritismo".
- **Gamificação**: Implementação inicial de níveis, pontos e sistema de certificados automáticos.
- **Glossário**: Dicionário de termos espíritas integrado às lições.

---

_Nota: Este changelog é gerado automaticamente com base nos registros do Git e documentações de desenvolvimento._
