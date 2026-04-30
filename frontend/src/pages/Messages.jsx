import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { socket } from '../socket';
import axios from 'axios';
import { Send, User as UserIcon, MessageSquare } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const Messages = () => {
  const { user } = useContext(AuthContext);
  const [conversations, setConversations] = useState([]);
  const [activeChat, setActiveChat] = useState(null); 
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if (user) {
      if (!socket.connected) {
        socket.connect();
      }
      socket.emit('setup', user);
      fetchConversations();
      
      if (location.state && location.state.landlordId) {
        setActiveChat({
          _id: location.state.landlordId,
          name: location.state.landlordName || 'Landlord'
        });
      }
    }
    
    return () => {
      // Don't disconnect here so Navbar can still listen, 
      // but if we had a dedicated connection we might.
    };
  }, [user, location]);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat._id);
      
      // Clear unread count locally for instant UI update
      setConversations(prev => prev.map(c => 
        c.user._id === activeChat._id ? { ...c, unreadCount: 0 } : c
      ));
    }
  }, [activeChat]);

  useEffect(() => {
    const messageHandler = async (data) => {
      if (activeChat && (data.senderId === activeChat._id || data.receiverId === activeChat._id || data.senderId === user._id)) {
        setMessages(prev => [...prev, data]);
        
        // If we received a message from the person we are actively chatting with, mark it as read immediately
        if (data.senderId === activeChat._id) {
          try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`/api/messages/${activeChat._id}/read`, {}, config);
          } catch (error) {
            console.error('Error marking as read', error);
          }
        }
      }
      fetchConversations();
    };

    socket.on('receive_message', messageHandler);
    return () => {
      socket.off('receive_message', messageHandler);
    };
  }, [activeChat, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get('/api/messages/conversations', config);
      setConversations(data);
    } catch (error) {
      console.error('Error fetching conversations', error);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data } = await axios.get(`/api/messages/${userId}`, config);
      setMessages(data);
    } catch (error) {
      console.error('Error fetching messages', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const messageData = {
        receiverId: activeChat._id,
        message: newMessage
      };
      
      const { data } = await axios.post('/api/messages', messageData, config);
      
      socket.emit('send_message', {
        ...data,
        senderId: user._id,
        receiverId: activeChat._id
      });

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message', error);
    }
  };

  if (!user) return <div className="text-center py-20 text-gray-600">Please log in to view messages.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 flex flex-col md:flex-row h-[85vh] gap-6">
      <div className="w-full md:w-1/3 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        <div className="p-4 border-b bg-gray-50">
          <h2 className="font-bold text-gray-900 text-lg flex items-center">
            <MessageSquare className="w-5 h-5 mr-2 text-primary" /> Conversations
          </h2>
        </div>
        <div className="overflow-y-auto flex-grow p-2">
          {conversations.length === 0 ? (
            <p className="text-gray-500 text-center p-4 text-sm">No conversations yet.</p>
          ) : (
            conversations.map((conv) => (
              <div 
                key={conv.user._id} 
                onClick={() => setActiveChat(conv.user)}
                className={`p-3 rounded-lg cursor-pointer mb-1 flex items-center gap-3 transition-colors ${activeChat?._id === conv.user._id ? 'bg-indigo-50 border-indigo-100 border' : 'hover:bg-gray-50 border border-transparent'}`}
              >
                <div className="bg-gray-200 p-2 rounded-full relative">
                  <UserIcon className="w-5 h-5 text-gray-500" />
                  {conv.unreadCount > 0 && activeChat?._id !== conv.user._id && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
                <div className="overflow-hidden flex-grow">
                  <div className="flex justify-between items-center">
                    <h4 className={`font-bold text-sm truncate ${conv.unreadCount > 0 && activeChat?._id !== conv.user._id ? 'text-gray-900' : 'text-gray-700'}`}>
                      {conv.user.name}
                    </h4>
                  </div>
                  <p className={`text-xs truncate ${conv.unreadCount > 0 && activeChat?._id !== conv.user._id ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                    {conv.lastMessage}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="w-full md:w-2/3 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        {activeChat ? (
          <>
            <div className="p-4 border-b bg-gray-50 flex items-center gap-3">
              <div className="bg-primary p-2 rounded-full"><UserIcon className="w-5 h-5 text-white" /></div>
              <h2 className="font-bold text-gray-900">{activeChat.name}</h2>
            </div>
            
            <div className="flex-grow p-4 overflow-y-auto bg-gray-50/50 space-y-4">
              {messages.map((msg, idx) => {
                const isMine = msg.senderId === user._id;
                return (
                  <div key={idx} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl px-4 py-2 ${isMine ? 'bg-primary text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'}`}>
                      <p>{msg.message}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
            
            <form onSubmit={handleSendMessage} className="p-4 border-t bg-white flex items-center gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                className="flex-grow px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button 
                type="submit" 
                disabled={!newMessage.trim()}
                className="bg-primary text-white p-2 rounded-full hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-grow flex items-center justify-center flex-col text-gray-400">
            <MessageSquare className="w-16 h-16 mb-4 text-gray-200" />
            <p className="text-lg">Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
