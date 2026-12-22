import AccessRole from "../models/AccessRole";
import Sector from "../models/Sector";
import { Sequelize } from "sequelize-typescript";
import User from "../models/User";
import Setting from "../models/Setting";
import Contact from "../models/Contact";
import ContactTag from "../models/ContactTag";
import Ticket from "../models/Ticket";
import Whatsapp from "../models/Whatsapp";
import WhatsappLidMap from "../models/WhatsappLidMap";
import ContactCustomField from "../models/ContactCustomField";
import Message from "../models/Message";
import OldMessage from "../models/OldMessage";
import Queue from "../models/Queue";
import WhatsappQueue from "../models/WhatsappQueue";
import UserQueue from "../models/UserQueue";
import Company from "../models/Company";
import Plan from "../models/Plan";
import TicketNote from "../models/TicketNote";
import QuickMessage from "../models/QuickMessage";
import Help from "../models/Help";
import TicketTraking from "../models/TicketTraking";
import Counter from "../models/Counter";
import UserRating from "../models/UserRating";
import QueueOption from "../models/QueueOption";
import Schedule from "../models/Schedule";
import Tag from "../models/Tag";
import TicketTag from "../models/TicketTag";
import ContactList from "../models/ContactList";
import ContactListItem from "../models/ContactListItem";
import Campaign from "../models/Campaign";
import CampaignSetting from "../models/CampaignSetting";
import BaileysContact from "../models/BaileysContact";
import CampaignShipping from "../models/CampaignShipping";
import Announcement from "../models/Announcement";
import Chat from "../models/Chat";
import ChatUser from "../models/ChatUser";
import ChatMessage from "../models/ChatMessage";
import Invoices from "../models/Invoices";
import Subscriptions from "../models/Subscriptions";
import BaileysKeys from "../models/BaileysKeys";
import UserSocketSession from "../models/UserSocketSession";
import OutOfTicketMessage from "../models/OutOfTicketMessages";
import Translation from "../models/Translation";
import Wavoip from "../models/Wavoip";
import Webhook from "../models/Webhook";
import MessageUsage from "../models/MessageUsage";
import AIAgent from "../models/AIAgent";
import AIAgentJob from "../models/AIAgentJob";
import AIAgentVersion from "../models/AIAgentVersion";
import CtwaReferral from "../models/CtwaReferral";
import AgentMemory from "../models/AgentMemory";
import AgentTrace from "../models/AgentTrace";
import AutomationJourney from "../models/AutomationJourney";
import AutomationStep from "../models/AutomationStep";
import AutomationEnrollment from "../models/AutomationEnrollment";
import AutomationTask from "../models/AutomationTask";
import AutomationResponse from "../models/AutomationResponse";
import AgentKnowledgeDoc from "../models/AgentKnowledgeDoc";
import AgentKnowledgeChunk from "../models/AgentKnowledgeChunk";
import CrmPipeline from "../models/CrmPipeline";
import CrmStage from "../models/CrmStage";
import CrmDeal from "../models/CrmDeal";
import CrmDealEvent from "../models/CrmDealEvent";
import Flow from "../models/Flow";
import FlowVersion from "../models/FlowVersion";
import FlowRun from "../models/FlowRun";
import FlowTask from "../models/FlowTask";
import FlowRunLog from "../models/FlowRunLog";
import IntegrationSource from "../models/IntegrationSource";
import ExternalRecord from "../models/ExternalRecord";
import ContentCategory from "../models/ContentCategory";
import Content from "../models/Content";
import ContentDelivery from "../models/ContentDelivery";
import StoreVisit from "../models/StoreVisit";
import LeadForm from "../models/LeadForm";
import LeadFormSubmission from "../models/LeadFormSubmission";
import ApiToken from "../models/ApiToken";
import CrmTask from "../models/CrmTask";
import AgentApproval from "../models/AgentApproval";
import FollowUpRule from "../models/FollowUpRule";
import FollowUpAction from "../models/FollowUpAction";
import CrmWatchRun from "../models/CrmWatchRun";
import AppointmentType from "../models/AppointmentType";
import AppointmentResource from "../models/AppointmentResource";
import Appointment from "../models/Appointment";
import ContactOptOut from "../models/ContactOptOut";

const dbConfig = require("../config/database");

const sequelize = new Sequelize(dbConfig);

// Diagnostic: logs pool wait time and query execution time. Instrumentation
// is cheap and always on; logging is at debug/trace level (silent by default)
// except for warn-level threshold breaches.
import { initPoolMonitor } from "./poolMonitor";
initPoolMonitor(sequelize);

const models = [
  Company,
  User,
  UserSocketSession,
  Contact,
  ContactTag,
  Ticket,
  Message,
  OldMessage,
  Whatsapp,
  WhatsappLidMap,
  ContactCustomField,
  Setting,
  Queue,
  WhatsappQueue,
  UserQueue,
  Plan,
  TicketNote,
  QuickMessage,
  Help,
  TicketTraking,
  Counter,
  UserRating,
  QueueOption,
  Schedule,
  Tag,
  TicketTag,
  ContactList,
  ContactListItem,
  Campaign,
  CampaignSetting,
  BaileysContact,
  BaileysKeys,
  CampaignShipping,
  Announcement,
  Chat,
  ChatUser,
  ChatMessage,
  Invoices,
  OutOfTicketMessage,
  Subscriptions,
  Translation,
  Wavoip,
  Webhook,
  MessageUsage,
  AIAgent,
  AIAgentJob,
  AIAgentVersion,
  CtwaReferral,
  AgentMemory,
  AgentTrace,
  AutomationJourney,
  AutomationStep,
  AutomationEnrollment,
  AutomationTask,
  AutomationResponse,
  AgentKnowledgeDoc,
  AgentKnowledgeChunk,
  CrmPipeline,
  CrmStage,
  CrmDeal,
  CrmDealEvent,
  Flow,
  FlowVersion,
  FlowRun,
  FlowTask,
  FlowRunLog,
  IntegrationSource,
  ExternalRecord,
  ContentCategory,
  Content,
  ContentDelivery,
  ContactOptOut,
  StoreVisit,
  LeadForm,
  LeadFormSubmission,
  ApiToken,
  CrmTask,
  AgentApproval,
  FollowUpRule,
  FollowUpAction,
  CrmWatchRun,
  AppointmentType,
  AppointmentResource,
  Appointment,
  AccessRole,
  Sector
];

sequelize.addModels(models);

export default sequelize;
