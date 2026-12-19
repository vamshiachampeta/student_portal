import { useEffect, useState } from "react";
import api from "../api";

function Messages() {
  const [messages, setMessages] = useState([]);
  const [formData, setFormData] = useState({
    receiver: "",
    subject: "",
    content: "",
  });

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/messages");
      setMessages(response.data.messages || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load messages."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !formData.receiver.trim() ||
      !formData.subject.trim() ||
      !formData.content.trim()
    ) {
      setError("Please complete all fields.");
      return;
    }

    try {
      setSending(true);

      await api.post("/messages", {
        receiver: formData.receiver.trim(),
        subject: formData.subject.trim(),
        content: formData.content.trim(),
      });

      setFormData({
        receiver: "",
        subject: "",
        content: "",
      });

      setSuccess("Message sent successfully.");
      await fetchMessages();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to send message."
      );
    } finally {
      setSending(false);
    }
  };

  const handleMarkAsRead = async (messageId) => {
    try {
      await api.patch(`/messages/${messageId}/read`);

      setMessages((previous) =>
        previous.map((message) =>
          message._id === messageId
            ? { ...message, read: true }
            : message
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update message status."
      );
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <h2>Messages</h2>
        <p>Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>Messages</h2>
        <p>Communicate with your professors.</p>
      </div>

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message" role="status">
          {success}
        </div>
      )}

      <section className="message-form-section">
        <h3>Send a Message</h3>

        <form onSubmit={handleSubmit} className="message-form">
          <div className="form-group">
            <label htmlFor="receiver">Professor User ID</label>
            <input
              type="text"
              id="receiver"
              name="receiver"
              placeholder="Enter professor's user ID"
              value={formData.receiver}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject</label>
            <input
              type="text"
              id="subject"
              name="subject"
              placeholder="Enter message subject"
              value={formData.subject}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Message</label>
            <textarea
              id="content"
              name="content"
              rows="5"
              placeholder="Write your message..."
              value={formData.content}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="primary-button"
            disabled={sending}
          >
            {sending ? "Sending..." : "Send Message"}
          </button>
        </form>
      </section>

      <section className="messages-list-section">
        <h3>Your Conversations</h3>

        {messages.length === 0 ? (
          <p>No messages available yet.</p>
        ) : (
          <div className="messages-list">
            {messages.map((message) => (
              <article
                key={message._id}
                className={`message-card ${
                  !message.read ? "unread" : ""
                }`}
              >
                <div className="message-card-header">
                  <h4>{message.subject}</h4>

                  {!message.read && (
                    <span className="unread-badge">Unread</span>
                  )}
                </div>

                <p>{message.content}</p>

                <div className="message-meta">
                  <span>
                    From: {message.sender?.name || "Unknown"}
                  </span>

                  <span>
                    To: {message.receiver?.name || "Unknown"}
                  </span>

                  <span>
                    {message.createdAt
                      ? new Date(message.createdAt).toLocaleString()
                      : ""}
                  </span>
                </div>

                {!message.read && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => handleMarkAsRead(message._id)}
                  >
                    Mark as Read
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Messages;
