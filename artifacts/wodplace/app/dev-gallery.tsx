import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { FeedPostCard } from '@/components/community/FeedPostCard';
import { FEED_EXAMPLES } from '@/components/community/feedPostExamples';
import { PhotoViewerModal } from '@/components/profile/PhotoViewerModal';
import { ProfilePostRows } from '@/components/profile/ProfilePostCards';
import { ProfilePostsEmpty } from '@/components/profile/ProfilePostsEmpty';
import { ProfilePostsView } from '@/components/profile/ProfilePostsView';
import { PROFILE_ACTIONS_POSTS, PROFILE_POSTS_SCENARIOS, STATE_POSTS_HELD, STATE_POSTS_SHORT } from '@/components/profile/profilePostsExamples';
import { router } from 'expo-router';
import { AppButton, type AppButtonVariant } from '@/components/AppButton';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { BottomNavBar } from '@/components/BottomNavBar';
import { ClassCard, AgendadoBadge } from '@/components/ClassCard';
import type { ClassSession } from '@/context/BookingContext';
import { useColors } from '@/hooks/useColors';
import { SPACING } from '@/constants/spacing';

function mockSession(overrides: Partial<ClassSession>): ClassSession {
  return {
    id: 'mock',
    date: new Date(),
    dateKey: '2026-10-21',
    type: 'CrossFit',
    coach: 'Coach de ejemplo',
    startMinutes: 9 * 60,
    endMinutes: 10 * 60,
    startDate: new Date(),
    durationLabel: '60 min',
    durationMin: 60,
    capacity: 15,
    isBooked: false,
    remaining: 5,
    hasStarted: false,
    hasEnded: false,
    canCancel: true,
    isWaitlisted: false,
    waitlistPosition: null,
    attendeeNames: [],
    notes: null,
    level: 'todos',
    ...overrides,
  };
}

const SESSION_AGENDADA = mockSession({ isBooked: true });
const SESSION_TERMINADA = mockSession({ hasEnded: true });
const SESSION_CANCELANDO = mockSession({ isBooked: true });

const VARIANTS: AppButtonVariant[] = [
  'primary',
  'dark',
  'outlineLight',
  'outlineDark',
  'destructive',
  'mutedDisabled',
  'softBooked',
  'waitlist',
];
const TONES: BadgeTone[] = ['success', 'warning', 'neutral', 'danger'];

/**
 * Solo __DEV__ -- nunca en producción (ver la entrada en el menú lateral,
 * profile.tsx, que solo aparece bajo la misma condición). Revisión visual
 * a ojo de los tokens/componentes de la primera ronda de cimientos; no es
 * parte de la app real. Ver AUDITORIA-VISUAL.md.
 */
export default function DevGalleryScreen() {
  const colors = useColors();
  if (!__DEV__) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Galería (dev)</Text>

        <Section title="AppButton -- paleta clara">
          {VARIANTS.map((v) => (
            <AppButton key={v} label={v} variant={v} palette="light" onPress={() => {}} compact />
          ))}
        </Section>

        <Section title="AppButton -- paleta oscura">
          {VARIANTS.map((v) => (
            <AppButton key={v} label={v} variant={v} palette="dark" onPress={() => {}} compact />
          ))}
        </Section>

        <Section title="AppButton -- deshabilitado / cargando">
          <AppButton label="Deshabilitado" disabled onPress={() => {}} compact />
          <AppButton label="Cargando" loading onPress={() => {}} compact />
        </Section>

        <Section title="Badge -- paleta clara">
          <View style={styles.row}>
            {TONES.map((t) => (
              <Badge key={t} label={t} tone={t} palette="light" />
            ))}
          </View>
        </Section>

        <Section title="Badge -- paleta oscura">
          <View style={styles.row}>
            {TONES.map((t) => (
              <Badge key={t} label={t} tone={t} palette="dark" />
            ))}
          </View>
        </Section>

        <Section title="EmptyState -- paleta clara">
          <EmptyState title="Sin datos" description="Texto de ejemplo." palette="light" />
        </Section>

        <Section title="EmptyState -- paleta oscura">
          <EmptyState title="Sin datos" description="Texto de ejemplo." palette="dark" />
        </Section>

        <Section title="Skeleton -- paleta clara">
          <Skeleton width="100%" height={16} palette="light" />
          <Skeleton width="60%" height={16} palette="light" />
        </Section>

        <Section title="Skeleton -- paleta oscura">
          <Skeleton width="100%" height={16} palette="dark" />
          <Skeleton width="60%" height={16} palette="dark" />
        </Section>

        <Section title="ClassCard -- agendada">
          <ClassCard
            session={SESSION_AGENDADA}
            now={new Date()}
            onPressAttendees={() => {}}
            actionSlot={<AgendadoBadge canCancel onRequestCancel={() => {}} />}
          />
        </Section>

        <Section title="ClassCard -- terminada">
          <ClassCard
            session={SESSION_TERMINADA}
            now={new Date()}
            onPressAttendees={() => {}}
            actionSlot={<Text style={{ color: colors.mutedForeground, fontSize: 12 }}>Terminada</Text>}
          />
        </Section>

        <Section title="ClassCard -- cancelando">
          <ClassCard
            session={SESSION_CANCELANDO}
            now={new Date()}
            onPressAttendees={() => {}}
            actionSlot={<AgendadoBadge active canCancel onRequestCancel={() => {}} />}
          />
        </Section>

        <Section title="Avatar -- con y sin foto">
          <View style={styles.row}>
            <Avatar uri="https://picsum.photos/200" onChange={() => {}} />
            <Avatar uri={null} onChange={() => {}} />
          </View>
        </Section>

        <Section title="AppHeader -- con y sin campana">
          <View style={{ gap: SPACING.sm }}>
            <AppHeader onBack={() => {}} showBell />
            <AppHeader onBack={() => {}} />
          </View>
        </Section>

        <Section title="BottomNavBar (real -- siempre se ve 'inactiva' aquí, ninguna pestaña coincide con /dev-gallery; compara el estado activo con cualquier pestaña real abierta)">
          <View style={{ height: 90 }}>
            <BottomNavBar />
          </View>
        </Section>
        <MisPublicacionesDev />
        <ComunidadDev />
      </ScrollView>
    </View>
  );
}

/**
 * "Mis publicaciones (dev)": tarjetas del rediseño del perfil (pedido 1 de 4) con datos de ejemplo. Solo __DEV__. Va sobre la superficie crema de Perfil
 * (#F2E9DB), no sobre el fondo de la galería. Estilo diario (v2). Al tocar una tarjeta solo se anota un "toque simulado": no navega ni abre nada.
 */
function MisPublicacionesDev() {
  const colors = useColors();
  const [last, setLast] = React.useState('(ninguno todavía)');
  return (
    <View style={[styles.postsDev, { backgroundColor: colors.cream }]}>
      <Text style={[styles.screenTitle, styles.postsDevTitle, { color: colors.foreground }]}>Mis publicaciones (dev)</Text>
      <Text style={[styles.postsDevNote, { color: colors.creamMuted }]}>Toque simulado: {last}</Text>
      {PROFILE_POSTS_SCENARIOS.map((scenario) => (
        <View key={scenario.title} style={styles.postsDevScenario}>
          <Text style={[styles.sectionTitle, styles.postsDevLabel, { color: colors.creamMuted }]}>{scenario.title}</Text>
          <ProfilePostRows
            posts={scenario.posts}
            reachedEnd={scenario.reachedEnd}
            isOwnProfile
            total={scenario.posts.length}
            onPressPost={(p) => setLast(`${p.id} (${p.imageUri !== null ? 'con foto' : 'solo texto'})`)}
          />
        </View>
      ))}
      <View style={styles.postsDevScenario}>
        <Text style={[styles.sectionTitle, styles.postsDevLabel, { color: colors.creamMuted }]}>Sin publicaciones</Text>
        <ProfilePostsEmpty isOwnProfile onCreate={() => setLast('crear mi primera publicación (toque simulado)')} />
      </View>
      <View style={styles.postsDevScenario}>
        <Text style={[styles.sectionTitle, styles.postsDevLabel, { color: colors.creamMuted }]}>Sin publicaciones (perfil de otra persona)</Text>
        <ProfilePostsEmpty isOwnProfile={false} />
      </View>
      <StateScenario title="Cargando" posts={[]} hasMore isLoading isLoadingMore={false} hasError={false} />
      <StateScenario title="Error" posts={[]} hasMore={false} isLoading={false} isLoadingMore={false} hasError />
      <StateScenario title="Cargando más" posts={STATE_POSTS_SHORT} hasMore isLoading={false} isLoadingMore hasError={false} />
      <StateScenario title="Error al cargar más (la foto retenida ahora se muestra)" posts={STATE_POSTS_HELD} hasMore isLoading={false} isLoadingMore={false} hasError />
      <StateScenario title="Error al recargar con datos" posts={STATE_POSTS_SHORT} hasMore={false} isLoading={false} isLoadingMore={false} hasError />
      <Text style={[styles.sectionTitle, styles.postsDevLabel, { color: colors.creamMuted }]}>acciones de la tarjeta de texto (5 variantes; los toques son simulados, la burbuja funciona)</Text>
      <ActionsVariant title="mi perfil" isOwnProfile initial={null} onLog={setLast} />
      <ActionsVariant title="otra persona, sin reaccionar" initial={null} onLog={setLast} />
      <ActionsVariant title="otra persona, con ❤️" initial="❤️" onLog={setLast} />
      <ActionsVariant title="otra persona, con 🔥" initial="🔥" onLog={setLast} />
      <ActionsVariant title="otra persona, con 🏆" initial="🏆" onLog={setLast} />
    </View>
  );
}

/**
 * "Comunidad (dev)": tarjeta de publicación del FEED (pedido 7) en sus estados, SIN conectar a nada. Los toques son simulados: Apoyar y la burbuja guardan la
 * reacción en memoria, las fotos abren el visor de verdad y cada acción del menú de tres puntos solo se anota. Va sobre la superficie crema.
 */
function ComunidadDev() {
  const colors = useColors();
  const [last, setLast] = React.useState('(ninguno todavía)');
  const [mine, setMine] = React.useState<Record<string, string | null>>(() => Object.fromEntries(FEED_EXAMPLES.map((e) => [e.post.id, e.post.myReaction])));
  const [viewer, setViewer] = React.useState<{ uris: readonly string[]; index: number } | null>(null);
  return (
    <View style={[styles.postsDev, { backgroundColor: colors.cream }]}>
      <Text style={[styles.screenTitle, styles.postsDevTitle, { color: colors.foreground }]}>Comunidad (dev)</Text>
      <Text style={[styles.postsDevNote, { color: colors.creamMuted }]}>Toque simulado: {last}</Text>
      {FEED_EXAMPLES.map((e) => (
        <View key={e.post.id} style={styles.postsDevScenario}>
          <Text style={[styles.sectionTitle, styles.postsDevLabel, { color: colors.creamMuted }]}>{e.title}</Text>
          <View style={styles.feedDevCard}>
            <FeedPostCard
              post={{ ...e.post, myReaction: mine[e.post.id] ?? null }}
              isAdmin={e.isAdmin}
              isAuthor={e.isAuthor}
              canEdit={e.canEdit}
              onPressAuthor={() => setLast(`${e.post.id}: abrir el perfil de ${e.post.authorName}`)}
              onOpenPhoto={(i) => { setViewer({ uris: e.post.imageUris, index: i }); setLast(`${e.post.id}: foto ${i + 1}`); }}
              onReact={(emoji) => { setMine((m) => ({ ...m, [e.post.id]: m[e.post.id] === emoji ? null : emoji })); setLast(`${e.post.id}: reacción ${emoji}`); }}
              onComment={() => setLast(`${e.post.id}: comentar`)}
              onMenuAction={(key) => setLast(`${e.post.id}: menú → ${key}`)}
            />
          </View>
        </View>
      ))}
      <PhotoViewerModal uris={viewer?.uris ?? []} startIndex={viewer ? viewer.index : null} onClose={() => setViewer(null)} />
    </View>
  );
}

/** Un escenario de carga/error del pedido 3. "Reintentar" es un toque simulado: muestra los esqueletos 1,5 s y vuelve al mismo escenario. */
function StateScenario({ title, posts, hasMore, isLoading, isLoadingMore, hasError }: { title: string; posts: typeof STATE_POSTS_SHORT; hasMore: boolean; isLoading: boolean; isLoadingMore: boolean; hasError: boolean }) {
  const colors = useColors();
  const [retrying, setRetrying] = React.useState(false);
  React.useEffect(() => {
    if (!retrying) return;
    const t = setTimeout(() => setRetrying(false), 1500);
    return () => clearTimeout(t);
  }, [retrying]);
  return (
    <View style={styles.postsDevScenario}>
      <Text style={[styles.sectionTitle, styles.postsDevLabel, { color: colors.creamMuted }]}>{title}</Text>
      <ProfilePostsView
        posts={retrying ? [] : posts}
        hasMore={hasMore}
        isLoading={isLoading || retrying}
        isLoadingMore={retrying ? false : isLoadingMore}
        hasError={retrying ? false : hasError}
        isOwnProfile
        onRetry={() => setRetrying(true)}
      />
    </View>
  );
}

/** Una variante de las acciones: guarda la reacción en memoria (sin API) para que "Apoyar" y la burbuja se puedan probar de verdad. */
function ActionsVariant({ title, isOwnProfile = false, initial, onLog }: { title: string; isOwnProfile?: boolean; initial: string | null; onLog: (t: string) => void }) {
  const colors = useColors();
  const [mine, setMine] = React.useState<Record<string, string | null>>(() => ({ [PROFILE_ACTIONS_POSTS[0].id]: initial }));
  return (
    <View style={styles.postsDevScenario}>
      <Text style={[styles.sectionTitle, styles.postsDevLabel, { color: colors.creamMuted }]}>{title}</Text>
      <ProfilePostRows
        posts={PROFILE_ACTIONS_POSTS}
        reachedEnd={false}
        isOwnProfile={isOwnProfile}
        myReactions={mine}
        onReact={(p, emoji) => {
          // Igual que el servidor: el mismo emoji quita la reacción; otro la cambia.
          setMine((m) => ({ ...m, [p.id]: m[p.id] === emoji ? null : emoji }));
          onLog(`${p.id}: reacción ${emoji}`);
        }}
        onComment={(p) => onLog(`${p.id}: comentar`)}
        onPressPost={(p) => onLog(`${p.id}: abrir`)}
      />
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: SPACING.xxl, gap: SPACING.xxl },
  screenTitle: { fontSize: 20, fontFamily: 'Inter_700Bold' },
  section: { gap: SPACING.sm },
  sectionTitle: { fontSize: 12, fontFamily: 'Inter_700Bold', textTransform: 'uppercase' },
  sectionBody: { gap: SPACING.sm },
  row: { flexDirection: 'row', gap: SPACING.sm, flexWrap: 'wrap' },
  // Cancela el relleno de la galería (SPACING.xxl) para que la crema llegue a los bordes, como la superficie de Perfil.
  postsDev: { marginHorizontal: -SPACING.xxl, marginBottom: -SPACING.xxl, paddingVertical: SPACING.xxl, gap: 28 },
  postsDevTitle: { paddingHorizontal: SPACING.xxl },
  postsDevNote: { paddingHorizontal: SPACING.xxl, fontSize: 12, fontFamily: 'Inter_500Medium', marginTop: -20 },
  postsDevScenario: { gap: 10 },
  postsDevLabel: { paddingHorizontal: SPACING.xxl },
  feedDevCard: { paddingHorizontal: 20 },
});
