
import { createRouter, createWebHistory } from 'vue-router';
import Landing from '../views/Landing.vue';
import CreateTicket from '../views/CreateTicket.vue';
import MyTickets from '../views/MyTickets.vue';
import UserLogin from '../views/UserLogin.vue';
import AgentLogin from '../views/AgentLogin.vue';
import AgentTickets from '../views/AgentTickets.vue';
import TicketDetail from '../views/TicketDetail.vue';
import AgentDashboard from '../views/AgentDashboard.vue';
import ManageUsers from '../views/ManageUsers.vue';
import ManageIT from '../views/ManageIT.vue';
import ManageFloors from '../views/ManageFloors.vue';
import ManageCategories from '../views/ManageCategories.vue';
import ManageLocations from '../views/ManageLocations.vue';
import { useAuth } from '../services/auth';

const routes = [
  { path: '/', name: 'home', component: Landing },
  { path: '/create-ticket', name: 'create', component: CreateTicket, meta: { requiresUser: true } },
  { path: '/my-tickets', name: 'mytickets', component: MyTickets, meta: { requiresUser: true } },
  { path: '/ticket/:id', name: 'ticket-detail', component: TicketDetail, props: true },
  { path: '/user-login', name: 'user-login', component: UserLogin },
  { path: '/agent-login', name: 'agent-login', component: AgentLogin },
  { path: '/agent/dashboard', name: 'agent-dashboard', component: AgentDashboard, meta: { requiresAgent: true } },
  { path: '/agent/tickets', name: 'agent-tickets', component: AgentTickets, meta: { requiresAgent: true } },
  { path: '/agent/users', name: 'agent-users', component: ManageUsers, meta: { requiresAgent: true } },
  { path: '/agent/it-users', name: 'agent-it-users', component: ManageIT, meta: { requiresAgent: true } },
  { path: '/agent/floors', name: 'agent-floors', component: ManageFloors, meta: { requiresAgent: true } },
  { path: '/agent/categories', name: 'agent-categories', component: ManageCategories, meta: { requiresAgent: true } },
  { path: '/agent/locations', name: 'agent-locations', component: ManageLocations, meta: { requiresAgent: true } },
];

const router = createRouter({ history: createWebHistory(), routes });

router.beforeEach((to,_from,next)=>{
  const { getCurrentUser, getCurrentAgent } = useAuth();
  if(to.meta.requiresUser && !getCurrentUser()){ next({ name:'user-login', query:{ redirect: to.fullPath } }); return; }
  if(to.meta.requiresAgent && !getCurrentAgent()){ next({ name:'agent-login', query:{ redirect: to.fullPath } }); return; }
  if(getCurrentAgent() && to.path === '/'){ next('/agent/tickets'); return; }
  const user = getCurrentUser();
  if(user){ const allowed=['/','/create-ticket','/my-tickets','/user-login','/ticket/'+(to.params?.id||'')]; if(!allowed.some(p=> to.path.startsWith(p))){ next('/'); return; } }
  next();
});

export default router;
