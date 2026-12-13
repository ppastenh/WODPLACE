import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as FileSystem from 'expo-file-system/legacy';
import { ScreenFrame } from '@/components/ScreenFrame';
import { CollapsingTabs } from '@/components/profile/CollapsingTabs';
import { BackToTopButton } from '@/components/profile/BackToTopButton';
import { nextCompact, nextShowBackToTop } from '@/components/profile/profileScroll';
import { useReduceMotion } from '@/components/profile/useReduceMotion';
import { ProfileTop } from '@/components/profile/ProfileTop';
import { profileTopPalette } from '@/components/profile/profileColors';
import { useAgendaColors } from '@/components/agenda/useAgendaColors';
import { Avatar } from '@/components/Avatar';
import { PostDetailModal } from '@/components/PostDetailModal';
import { nameInitials } from '@/components/profile/nameInitials';
import { ProfileMyPostsTab } from '@/components/profile/ProfileMyPostsTab';
import { PostCommentsSheet } from '@/components/comments/PostCommentsSheet';
import { EditPhraseModal } from '@/components/EditPhraseModal';
import { SideDrawer, DrawerNavItem } from '@/components/SideDrawer';
import { AttendeesModal } from '@/components/AttendeesModal';
import { CancelConfirmModal } from '@/components/CancelConfirmModal';
import { ClassCard, AgendadoBadge } from '@/components/ClassCard';
import { useAuth } from '@/context/AuthContext';
import { useBooking, ClassSession } from '@/context/BookingContext';
import { useNotifications } from '@/context/NotificationsContext';
import { useColors } from '@/hooks/useColors';
import { useMyPosts, useListBookings, uploadAvatarImage, SKILL_LEVEL_LABELS, type SocialPost } from '@workspace/api-client-react';
import { CancelledClassCard } from '@/components/CancelledClassCard';
import { selectCancelledClasses } from '@/lib/cancelledBookings';
import { nowInChileParts } from '@/lib/dateUtils';
import { useRefetchOnFocusIfStale } from '@/lib/useRefetchOnFocusIfStale';
import { getAdminNavItem, shouldShowContracts } from '@/lib/navigation';

const NAV_ITEMS: Omit<DrawerNavItem, 'badge'>[] = [
  { key: 'personal-data', label: 'Datos Personales', icon: 'user', route: '/personal-data' },
  { key: 'notifications', label: 'Notificaciones', icon: 'bell', route: '/notifications' },
  { key: 'medallas', label: 'Medallas', icon: 'star', route: '/medallas' },
  { key: 'plan', label: 'Plan', icon: 'award', route: '/plan' },
  { key: 'contracts', label: 'Contratos Activos', icon: 'file-text', route: '/active-contracts' },
];

// ─── ProfileScreen ─────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const colors = useColors();
  const a = useAgendaColors();
  const top = profileTopPalette(colors);
  const { user, adminStatus, hasBoxMembership, updateProfile, logout } = useAuth();
  const { now, getUpcomingBooked, getAttendeeNames, cancel } = useBooking();
  const { unreadCount } = useNotifications();
  const pathname = usePathname();

  const [phraseVisible, setPhraseVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [attendeesSession, setAttendeesSession] = useState<ClassSession | null>(null);
  const [cancelSession, setCancelSession] = useState<ClassSession | null>(null);
  const [activeTab, setActiveTab] = useState<'agendado' | 'posts'>('agendado');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [commentsPost, setCommentsPost] = useState<SocialPost | null>(null);
  const [compactTabs, setCompactTabs] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const agendadoRef = useRef<ScrollView>(null);
  const postsRef = useRef<ScrollView>(null);
  const reduceMotion = useReduceMotion();
  const onScrollMetrics = useCallback((m: { offsetY: number; viewportHeight: number }) => {
    setCompactTabs((prev) => nextCompact(prev, m.offsetY));
    setShowBackToTop((prev) => nextShowBackToTop(prev, m.offsetY, m.viewportHeight));
  }, []);
  const changeTab = (key: string) => {
    setActiveTab(key as 'agendado' | 'posts');
    setCompactTabs(false);
    setShowBackToTop(false);
  };
  const scrollToTop = () => (activeTab === 'agendado' ? agendadoRef : postsRef).current?.scrollTo({ y: 0, animated: !reduceMotion });
  const [avatarUploading, setAvatarUploading] = useState(false);

  const {
    posts: myPosts,
    isLoading: postsLoading,
    isFetchingNextPage: postsLoadingMore,
    hasMore: postsHasMore,
    fetchNextPage: fetchMorePosts,
    refresh: refreshPosts,
    updatePost: updateMyPost,
    isError: postsError,
    isNextPageError: postsNextPageError,
  } = useMyPosts(user?.id ?? '', undefined, { keepPostsOnError: true });
  // El detalle se lee de la lista viva: lo que cambie en la tarjeta (o al revés) se ve sin recargar.
  const selectedPost = myPosts.find((p) => p.id === selectedPostId) ?? null;

  // Clases que el box canceló y en las que tenía reserva (GET /class-sessions las esconde). Mientras carga o si falla, la
  // sección simplemente no aparece: nunca se muestra "Canceladas" vacía.
  const bookingsQuery = useListBookings(
    { userId: user?.id ?? '' },
    { query: { enabled: !!user && !!hasBoxMembership, staleTime: 60_000 } as never },
  );
  useRefetchOnFocusIfStale(bookingsQuery);

  if (!user) return null;

  const bookedSessions = getUpcomingBooked(10);
  const cancelledClasses = bookingsQuery.isError
    ? []
    : selectCancelledClasses(bookingsQuery.data, nowInChileParts(now).dateKey);

  const adminNavItem = getAdminNavItem(adminStatus);
  // Contratos Activos and Plan only make sense once the athlete belongs to
  // a box — an admin role has the platform agreement instead (adminNavItem
  // above), not either of these.
  const showContracts = shouldShowContracts(adminStatus, hasBoxMembership);
  const navItems: DrawerNavItem[] = NAV_ITEMS.filter(
    (item) =>
      (item.key !== 'contracts' && item.key !== 'plan') || showContracts,
  ).map((item) => ({
    ...item,
    badge: item.key === 'notifications' ? unreadCount : undefined,
  }));
  // Solo en desarrollo -- nunca en una build de producción (__DEV__ es
  // falso ahí). Revisa tokens/componentes base a ojo; ver ESTADO.md/
  // AUDITORIA-VISUAL.md.
  if (__DEV__) {
    navItems.push({ key: 'dev-gallery', label: 'Galería (dev)', icon: 'grid', route: '/dev-gallery' });
  }
  const handleNavigate = (route: string) => {
    setDrawerVisible(false);
    if (route !== pathname) router.push(route as never);
  };

  const handleAvatarChange = async (localUri: string) => {
    setAvatarUploading(true);
    try {
      const mime = localUri.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
      const nativeUploader = Platform.OS !== 'web'
        ? async (uploadURL: string, fileUri: string, contentType: string) => {
            const result = await FileSystem.uploadAsync(uploadURL, fileUri, {
              httpMethod: 'PUT',
              uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
              headers: { 'Content-Type': contentType },
            });
            if (result.status < 200 || result.status >= 300) {
              throw new Error(`La imagen no se pudo subir (HTTP ${result.status}). Intenta de nuevo.`);
            }
          }
        : undefined;
      const remoteUrl = await uploadAvatarImage(user.id, localUri, mime, nativeUploader);
      await updateProfile({ avatarUri: remoteUrl });
    } catch (err) {
      console.warn('Avatar upload failed:', err);
      Alert.alert('Error al subir foto', 'No pudimos actualizar tu foto de perfil. Intenta de nuevo.');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleLogout = async () => {
    setDrawerVisible(false);
    await logout();
    router.replace('/login');
  };

  const handleConfirmCancel = async () => {
    if (!cancelSession) return;
    const session = cancelSession;
    setCancelSession(null);
    try {
      await cancel(session);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    } catch (error) {
      if (error instanceof Error && error.message === 'CANNOT_CANCEL_PAST_SESSION') {
        Alert.alert(
          'No se puede cancelar',
          'Esta clase ya terminó, así que queda registrada en tu historial.',
        );
        return;
      }
      Alert.alert('No se pudo cancelar', 'Intenta nuevamente en unos segundos.');
    }
  };

  return (
    <View style={styles.container}>
      <ScreenFrame showBell onMenu={() => setDrawerVisible(true)} menuOpen={drawerVisible}>
        {/* ── Parte de arriba — siempre dibujada, nunca se desmonta ── */}
        <View style={styles.profileTopSection}>
          <ProfileTop
            avatar={
              <View>
                <Avatar
                  size={52}
                  cameraSize={20}
                  initials={{ text: nameInitials(user.name), background: top.tagBackground, color: colors.charcoalAccentLight }}
                  uri={user.avatarUri}
                  onChange={handleAvatarChange}
                  cameraColors={{ background: top.cameraBg, icon: top.cameraIcon, border: top.cameraBorder }}
                />
                {avatarUploading && (
                  <View style={styles.avatarUploadingOverlay} pointerEvents="none">
                    <ActivityIndicator color="#fff" />
                  </View>
                )}
              </View>
            }
            name={user.name}
            phrase={user.phrase}
            status={user.status}
            rank={user.rank}
            onEditPhrase={() => setPhraseVisible(true)}
          />

          <CollapsingTabs
            options={[
              { key: 'agendado', label: 'Agendado', icon: 'calendar' },
              { key: 'posts', label: 'Mis publicaciones', icon: 'edit-3' },
            ]}
            value={activeTab}
            onChange={changeTab}
            compact={compactTabs}
          />
        </View>

        {/* ── Contenido de la pestaña (con scroll, bajo la parte de arriba fija) ── */}
        <View style={styles.tabContent}>
        {activeTab === 'agendado' ? (
          <ScrollView
            ref={agendadoRef}
            contentContainerStyle={styles.agendadoContent}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={100}
            onScroll={(e) => onScrollMetrics({ offsetY: e.nativeEvent.contentOffset.y, viewportHeight: e.nativeEvent.layoutMeasurement.height })}
          >
            {bookedSessions.length === 0 ? (
              <View style={styles.emptyState}>
                <Feather name="calendar" size={26} color={a.surfaceTextMuted} />
                <Text style={[styles.emptyTitle, { color: a.surfaceText }]}>Aún no tienes clases agendadas</Text>
                <Text style={[styles.emptyText, { color: a.surfaceTextMuted }]}>
                  Reserva tu próximo WOD desde Agenda, en el menú de abajo.
                </Text>
              </View>
            ) : (
              <View style={styles.list}>
                {bookedSessions.map((session) => (
                  <ClassCard
                    key={session.id}
                    session={session}
                    now={now}
                    showDayLabel
                    onPressAttendees={() => setAttendeesSession(session)}
                    actionSlot={
                      <AgendadoBadge
                        canCancel={session.canCancel}
                        active={cancelSession?.id === session.id}
                        onRequestCancel={() => setCancelSession(session)}
                      />
                    }
                  />
                ))}
              </View>
            )}

            {cancelledClasses.length > 0 ? (
              <View style={styles.cancelledSection}>
                <Text accessibilityRole="header" style={[styles.cancelledTitle, { color: a.surfaceText }]}>
                  Canceladas
                </Text>
                <View style={styles.list}>
                  {cancelledClasses.map((item) => (
                    <CancelledClassCard key={item.key} item={item} />
                  ))}
                </View>
              </View>
            ) : null}
          </ScrollView>
        ) : (
          <ProfileMyPostsTab
            posts={myPosts}
            hasMore={postsHasMore}
            isLoading={postsLoading}
            isLoadingMore={postsLoadingMore}
            hasError={postsError || postsNextPageError}
            onRetry={postsNextPageError ? fetchMorePosts : refreshPosts}
            onFetchNextPage={fetchMorePosts}
            onCommentPost={(post) => setCommentsPost(post)}
            scrollRef={postsRef}
            onScrollMetrics={onScrollMetrics}
            onSelectPost={(post) => setSelectedPostId(post.id)}
          />
        )}
        <BackToTopButton visible={showBackToTop} onPress={scrollToTop} />
        </View>
      </ScreenFrame>

      <CancelConfirmModal
        visible={!!cancelSession}
        onClose={() => setCancelSession(null)}
        onConfirm={handleConfirmCancel}
      />
      <EditPhraseModal
        visible={phraseVisible}
        onClose={() => setPhraseVisible(false)}
        initialValue={user.phrase}
        onSave={(value) => updateProfile({ phrase: value })}
      />
      <SideDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        onOpen={() => setDrawerVisible(true)}
        onNavigate={handleNavigate}
        currentRoute={pathname}
        userName={user.name}
        avatarUri={user.avatarUri}
        navItems={navItems}
        adminNavItem={adminNavItem}
        onLogout={handleLogout}
      />
      <AttendeesModal
        visible={!!attendeesSession}
        onClose={() => setAttendeesSession(null)}
        session={attendeesSession}
        names={attendeesSession ? getAttendeeNames(attendeesSession, user.name) : []}
      />
      <PostCommentsSheet
        post={commentsPost}
        userId={user.id}
        authorName={user.name}
        isAdmin={!!adminStatus?.roles.some((r) => r === 'box_admin' || r === 'super_admin')}
        isActive={user.status === 'active'}
        visible={!!commentsPost}
        onClose={() => setCommentsPost(null)}
        onDelta={(postId, delta) => {
          const current = myPosts.find((p) => p.id === postId);
          if (current) updateMyPost(postId, { commentCount: Math.max(0, current.commentCount + delta) });
        }}
        colors={colors}
      />
      <PostDetailModal
        post={selectedPost}
        visible={!!selectedPost}
        onClose={() => setSelectedPostId(null)}
        isOwnProfile
        onComment={(post) => {
          // La ventana de comentarios no puede abrirse sobre otra ventana: se cierra el detalle y luego se abre.
          setSelectedPostId(null);
          setTimeout(() => setCommentsPost(post), 350);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  // Parte de arriba: fija, fuera de los contenedores con scroll
  tabContent: { flex: 1 },
  profileTopSection: { paddingHorizontal: 20, paddingTop: 20 },
  avatarUploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 44,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Pestaña Agendado
  agendadoContent: { paddingHorizontal: 20, paddingBottom: 110, paddingTop: 8 },
  list: { gap: 12 },
  cancelledSection: { marginTop: 24, gap: 12 },
  cancelledTitle: { fontSize: 15, fontFamily: 'Inter_700Bold' },
  emptyState: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  emptyText: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center' },
});
