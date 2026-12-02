<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

interface ChatMessage {
  id: number;
  role: 'assistant' | 'user';
  content: string;
  time: string;
}

interface ChatHistory {
  id: number;
  title: string;
  messages: ChatMessage[];
  updatedAt: string;
}

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{ 'update:open': [boolean] }>();
const route = useRoute();
const now = () =>
  new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });

const conversations = ref<ChatHistory[]>([
  {
    id: 1,
    title: 'Tóm tắt hợp đồng sắp hết hạn',
    updatedAt: 'Hôm nay',
    messages: [
      {
        id: 1,
        role: 'assistant',
        content:
          'Xin chào! Tôi là trợ lý AI của hệ thống HR. Tôi có thể hỗ trợ tra cứu nhân sự, hợp đồng, chấm công và quy trình nội bộ.',
        time: now(),
      },
    ],
  },
  {
    id: 2,
    title: 'Kiểm tra hồ sơ BHXH',
    updatedAt: 'Hôm qua',
    messages: [
      {
        id: 2,
        role: 'user',
        content: 'Nhân viên Nguyễn Văn An đã hoàn tất hồ sơ BHXH chưa?',
        time: '09:42',
      },
      {
        id: 3,
        role: 'assistant',
        content:
          'Nhân viên này đã có hồ sơ BHXH. Số sổ hiện tại có thể được xem trong phần Hồ sơ bảo hiểm xã hội.',
        time: '09:42',
      },
    ],
  },
]);

const activeId = ref(1);
const activeConversation = computed(
  () => conversations.value.find((conversation) => conversation.id === activeId.value)!,
);
const message = ref('');
const sending = ref(false);
const historyOpen = ref(false);
const scrollArea = ref<HTMLElement>();

const pageContext = computed(() => {
  if (route.path.startsWith('/contracts')) return 'Hợp đồng lao động';
  if (route.path.startsWith('/statutory')) return 'BHXH & Thuế TNCN';
  if (route.path.startsWith('/attendance')) return 'Chấm công';
  if (route.path.startsWith('/leave')) return 'Nghỉ phép';
  if (route.path.startsWith('/employees')) return 'Hồ sơ nhân viên';
  return 'Tổng quan HR';
});

const suggestions = computed(() => {
  if (route.path.startsWith('/contracts'))
    return ['Hợp đồng sắp hết hạn', 'Quy trình ký hợp đồng', 'Tìm hợp đồng của nhân viên'];
  if (route.path.startsWith('/statutory'))
    return ['Hồ sơ BHXH thiếu', 'Cách cấp sổ mới', 'Điều chỉnh đơn vị đóng'];
  if (route.path.startsWith('/attendance'))
    return ['Tổng hợp công tháng', 'Nhân viên đi muộn', 'Xuất báo cáo'];
  return ['Tóm tắt hôm nay', 'Quy tắc nghỉ phép', 'Tạo báo cáo nhân sự'];
});

function scrollToBottom() {
  void nextTick(() => {
    if (scrollArea.value) scrollArea.value.scrollTop = scrollArea.value.scrollHeight;
  });
}

function newConversation() {
  const id = Date.now();
  conversations.value.unshift({
    id,
    title: 'Cuộc trò chuyện mới',
    updatedAt: 'Vừa xong',
    messages: [
      {
        id,
        role: 'assistant',
        content: `Xin chào! Bạn đang ở ${pageContext.value}. Tôi có thể phân tích dữ liệu hoặc hướng dẫn quy trình cho bạn.`,
        time: now(),
      },
    ],
  });
  activeId.value = id;
  historyOpen.value = false;
  message.value = '';
  scrollToBottom();
}

function selectConversation(id: number) {
  activeId.value = id;
  historyOpen.value = false;
  scrollToBottom();
}

function simulateResponse(prompt: string) {
  const text = prompt.toLowerCase();
  if (text.includes('hết hạn') || text.includes('sắp hết hạn'))
    return 'Hiện có 8 hợp đồng sắp hết hạn trong 30 ngày. Tôi đề xuất kiểm tra danh mục “Sắp hết hạn” để xem nhân viên, ngày kết thúc và ưu tiên tái ký.';
  if (text.includes('ký') || text.includes('phê duyệt'))
    return 'Quy trình hợp đồng gồm 4 bước: Nháp → Chờ ký → Ký → Hiệu lực. Chỉ hợp đồng ở trạng thái Nháp mới được chỉnh sửa nội dung.';
  if (text.includes('bhxh') || text.includes('bảo hiểm'))
    return 'Với hợp đồng 07002 hoặc 07003, hệ thống sẽ kiểm tra hồ sơ BHXH sau khi tạo hợp đồng. Nếu chưa có hồ sơ, bạn có thể mở tờ khai TK1-TS để cấp mới.';
  if (text.includes('chấm công') || text.includes('công tháng'))
    return 'Bạn có thể xem tổng hợp công theo nhân viên và kỳ chấm công tại mục Chấm công > Chấm công tháng.';
  if (text.includes('nghỉ phép'))
    return 'Nghỉ phép có thể được tra cứu theo trạng thái, nhân viên và khoảng thời gian. Tôi khuyên bạn kiểm tra số phép năm trước khi duyệt đơn.';
  if (text.includes('báo cáo'))
    return 'Tôi đã mô phỏng một báo cáo tổng hợp. Dữ liệu thực tế cần được kết nối với API báo cáo của backend tại giai đoạn tích hợp.';
  return `Tôi đã ghi nhận yêu cầu “${prompt}”. Trong phiên bản giả lập, tôi có thể hướng dẫn quy trình và gợi ý bước tiếp theo. Khi kết nối AI thật, tôi sẽ phân tích dữ liệu trực tiếp từ hệ thống.`;
}

async function sendSuggestion(prompt: string) {
  message.value = prompt;
  await send();
}

async function send() {
  const prompt = message.value.trim();
  if (!prompt || sending.value) return;

  activeConversation.value.messages.push({
    id: Date.now(),
    role: 'user',
    content: prompt,
    time: now(),
  });
  activeConversation.value.title =
    activeConversation.value.title === 'Cuộc trò chuyện mới'
      ? prompt.slice(0, 34) + (prompt.length > 34 ? '…' : '')
      : activeConversation.value.title;
  message.value = '';
  sending.value = true;
  scrollToBottom();

  await new Promise((resolve) => setTimeout(resolve, 650));
  activeConversation.value.messages.push({
    id: Date.now() + 1,
    role: 'assistant',
    content: simulateResponse(prompt),
    time: now(),
  });
  sending.value = false;
  activeConversation.value.updatedAt = 'Vừa xong';
  scrollToBottom();
}

watch(
  () => props.open,
  (value) => {
    if (value) scrollToBottom();
  },
);
</script>

<template>
  <Teleport to="body">
    <Transition name="ai-panel">
      <aside
        v-if="open"
        class="ai-chat-panel"
        aria-label="Trợ lý AI"
      >
        <header class="ai-chat-header">
          <div class="ai-chat-heading">
            <span class="ai-chat-icon"><i class="pi pi-sparkles" /></span>
            <div>
              <h2>Trợ lý AI</h2>
              <p><span class="ai-online" /> Sẵn sàng hỗ trợ</p>
            </div>
          </div>
          <div class="ai-chat-actions">
            <button
              type="button"
              class="ai-icon-button"
              title="Lịch sử trò chuyện"
              :class="{ active: historyOpen }"
              @click="historyOpen = !historyOpen"
            >
              <i class="pi pi-history" />
            </button>
            <button
              type="button"
              class="ai-icon-button"
              title="Đóng"
              @click="emit('update:open', false)"
            >
              <i class="pi pi-times" />
            </button>
          </div>
        </header>

        <Transition name="history">
          <section
            v-if="historyOpen"
            class="ai-history"
          >
            <div class="ai-history-heading">
              <strong>Lịch sử trò chuyện</strong>
              <button
                type="button"
                @click="newConversation"
              >
                <i class="pi pi-plus" /> Mới
              </button>
            </div>
            <button
              v-for="conversation in conversations"
              :key="conversation.id"
              type="button"
              class="ai-history-item"
              :class="{ active: conversation.id === activeId }"
              @click="selectConversation(conversation.id)"
            >
              <i class="pi pi-comments" />
              <span>
                <strong>{{ conversation.title }}</strong>
                <small>{{ conversation.updatedAt }}</small>
              </span>
            </button>
          </section>
        </Transition>

        <div
          ref="scrollArea"
          class="ai-chat-messages"
        >
          <div class="ai-context">
            <i class="pi pi-map-marker" />
            <span>Ngữ cảnh: <strong>{{ pageContext }}</strong></span>
          </div>
          <article
            v-for="item in activeConversation.messages"
            :key="item.id"
            class="ai-message"
            :class="item.role"
          >
            <span
              v-if="item.role === 'assistant'"
              class="ai-message-avatar"
            >
              <i class="pi pi-sparkles" />
            </span>
            <div class="ai-message-content">
              <p>{{ item.content }}</p>
              <time>{{ item.time }}</time>
            </div>
          </article>
          <article
            v-if="sending"
            class="ai-message assistant"
            aria-label="Trợ lý đang trả lời"
          >
            <span class="ai-message-avatar"><i class="pi pi-sparkles" /></span>
            <div class="ai-message-content ai-thinking">
              <span /><span /><span />
            </div>
          </article>
        </div>

        <footer class="ai-chat-composer">
          <div class="ai-suggestions">
            <button
              v-for="suggestion in suggestions"
              :key="suggestion"
              type="button"
              :disabled="sending"
              @click="sendSuggestion(suggestion)"
            >
              {{ suggestion }}
            </button>
          </div>
          <form
            class="ai-input-wrap"
            @submit.prevent="send"
          >
            <textarea
              v-model="message"
              rows="2"
              placeholder="Hỏi trợ lý AI..."
              :disabled="sending"
              @keydown.enter.exact.prevent="send"
            />
            <button
              type="submit"
              class="ai-send-button"
              :disabled="!message.trim() || sending"
              aria-label="Gửi tin nhắn"
            >
              <i class="pi pi-arrow-up" />
            </button>
          </form>
          <small>AI có thể mắc sai sót. Hãy kiểm tra lại thông tin quan trọng.</small>
        </footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ai-chat-panel {
  position: fixed;
  right: 0;
  top: 64px;
  bottom: 0;
  z-index: 70;
  width: 420px;
  max-width: 100vw;
  background: #fff;
  border-left: 1px solid #e1e4e8;
  box-shadow: -12px 0 32px rgba(21, 31, 44, 0.12);
  display: grid;
  grid-template-rows: 72px minmax(0, 1fr) auto;
  overflow: hidden;
}

.ai-chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #edf0f3;
}
.ai-chat-heading {
  display: flex;
  align-items: center;
  gap: 10px;
}
.ai-chat-heading h2 {
  margin: 0;
  font-size: 15px;
}
.ai-chat-heading p {
  margin: 3px 0 0;
  color: #697386;
  font-size: 11px;
}
.ai-chat-icon {
  width: 38px;
  height: 38px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 11px;
  color: #fff;
  background: linear-gradient(135deg, #246bfd, #8358e8);
  box-shadow: 0 6px 16px rgba(67, 94, 210, 0.22);
}
.ai-online {
  display: inline-block;
  width: 7px;
  height: 7px;
  margin-right: 4px;
  border-radius: 50%;
  background: #22a06b;
}
.ai-chat-actions {
  display: flex;
  gap: 4px;
}
.ai-icon-button {
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #697386;
}
.ai-icon-button:hover,
.ai-icon-button.active {
  background: #f2f4f7;
  color: #246bfd;
}

.ai-history {
  position: absolute;
  left: 0;
  right: 0;
  top: 72px;
  z-index: 5;
  max-height: 330px;
  overflow-y: auto;
  padding: 12px;
  background: #fff;
  border-bottom: 1px solid #e6e9ed;
  box-shadow: 0 10px 24px rgba(21, 31, 44, 0.12);
}
.ai-history-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px 10px;
  font-size: 12px;
}
.ai-history-heading button {
  display: flex;
  align-items: center;
  gap: 5px;
  border: 0;
  background: transparent;
  color: #246bfd;
  font-weight: 600;
}
.ai-history-item {
  width: 100%;
  min-height: 58px;
  display: flex;
  align-items: center;
  gap: 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  padding: 8px;
  color: #3d4654;
}
.ai-history-item:hover,
.ai-history-item.active {
  background: #edf4ff;
  color: #175bc7;
}
.ai-history-item > i {
  width: 30px;
  text-align: center;
}
.ai-history-item span {
  min-width: 0;
  display: grid;
  gap: 3px;
}
.ai-history-item strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
}
.ai-history-item small {
  color: #8790a0;
  font-size: 10px;
}

.ai-chat-messages {
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
  background: #fafbfc;
}
.ai-context {
  width: fit-content;
  margin: 0 auto 18px;
  display: flex;
  align-items: center;
  gap: 6px;
  color: #697386;
  background: #fff;
  border: 1px solid #e8ebef;
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 10px;
}
.ai-context i {
  color: #246bfd;
}
.ai-message {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  margin: 14px 0;
}
.ai-message.user {
  justify-content: flex-end;
}
.ai-message-avatar {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 9px;
  color: #fff;
  background: linear-gradient(135deg, #246bfd, #8358e8);
  font-size: 12px;
}
.ai-message-content {
  max-width: 82%;
  border: 1px solid #e7eaf0;
  border-radius: 14px 14px 14px 4px;
  background: #fff;
  padding: 10px 12px 7px;
  box-shadow: 0 2px 8px rgba(28, 39, 58, 0.04);
}
.ai-message.user .ai-message-content {
  border: 0;
  border-radius: 14px 14px 4px 14px;
  background: #246bfd;
  color: #fff;
}
.ai-message-content p {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
}
.ai-message-content time {
  display: block;
  margin-top: 5px;
  color: #98a0ad;
  font-size: 9px;
  text-align: right;
}
.ai-message.user time {
  color: #dbe8ff;
}
.ai-thinking {
  display: flex;
  gap: 4px;
  padding: 14px;
}
.ai-thinking span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #aab2bf;
  animation: ai-bounce 1s infinite ease-in-out;
}
.ai-thinking span:nth-child(2) { animation-delay: 0.15s; }
.ai-thinking span:nth-child(3) { animation-delay: 0.3s; }

.ai-chat-composer {
  border-top: 1px solid #edf0f3;
  padding: 10px 12px 8px;
  background: #fff;
}
.ai-suggestions {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
  overflow-x: auto;
  padding: 2px 0;
}
.ai-suggestions button {
  flex: 0 0 auto;
  height: 30px;
  border: 1px solid #dde5f0;
  border-radius: 999px;
  background: #f8fafc;
  color: #536174;
  padding: 0 10px;
  font-size: 10px;
}
.ai-suggestions button:hover {
  border-color: #9bbcf4;
  color: #175bc7;
  background: #edf4ff;
}
.ai-input-wrap {
  position: relative;
}
.ai-input-wrap textarea {
  width: 100%;
  min-height: 62px;
  max-height: 140px;
  resize: vertical;
  border: 1px solid #dfe4ea;
  border-radius: 12px;
  padding: 10px 48px 10px 12px;
  outline: none;
  color: #29313d;
  font-size: 12px;
  line-height: 1.5;
}
.ai-input-wrap textarea:focus {
  border-color: #78a9ed;
  box-shadow: 0 0 0 3px #246bfd12;
}
.ai-send-button {
  position: absolute;
  right: 8px;
  bottom: 8px;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 9px;
  background: #246bfd;
  color: #fff;
}
.ai-send-button:disabled {
  background: #dfe4ea;
  color: #9aa3af;
  cursor: not-allowed;
}
.ai-chat-composer > small {
  display: block;
  margin-top: 6px;
  color: #99a1ae;
  text-align: center;
  font-size: 9px;
}
.ai-panel-enter-active,
.ai-panel-leave-active,
.history-enter-active,
.history-leave-active {
  transition: all 0.22s ease;
}
.ai-panel-enter-from,
.ai-panel-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
.history-enter-from,
.history-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
@keyframes ai-bounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-5px); }
}
@media (max-width: 640px) {
  .ai-chat-panel {
    top: 64px;
    width: 100vw;
  }
  .ai-message-content {
    max-width: 88%;
  }
}
</style>
