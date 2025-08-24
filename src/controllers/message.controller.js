const logger = require('../utils/logger');
const whatsappService = require('../services/whatsapp.service');

const messageController = {
    sendPersonalMessage: async (req, res) => {
        try {
            const { phoneNumber, message } = req.body;

            logger.info(`📨 Send message request received for ${phoneNumber}`);

            // Validation
            if (!phoneNumber || !message) {
                logger.warn('❌ Missing required fields: phoneNumber or message');
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields',
                    message: 'phoneNumber and message are required'
                });
            }

            if (typeof message !== 'string' || message.trim() === '') {
                logger.warn('❌ Invalid message format');
                return res.status(400).json({
                    success: false,
                    error: 'Invalid message format',
                    message: 'Message must be a non-empty string'
                });
            }

            // Check if WhatsApp is connected
            if (!whatsappService.isConnected) {
                logger.warn('❌ WhatsApp not connected');
                return res.status(503).json({
                    success: false,
                    error: 'Service unavailable',
                    message: 'WhatsApp is not connected. Please check connection status.'
                });
            }

            // Send message
            const result = await whatsappService.sendMessage(phoneNumber, message.trim());

            logger.info(`✅ Message sent successfully to ${phoneNumber}`);

            const response = {
                success: true,
                data: {
                    phoneNumber,
                    message: message.trim(),
                    status: 'sent',
                    timestamp: new Date().toISOString()
                },
                message: result.message
            };

            res.status(200).json(response);

        } catch (error) {
            logger.error('❌ Error in send message controller:', error);

            const response = {
                success: false,
                error: 'Failed to send message',
                message: error.message,
                timestamp: new Date().toISOString()
            };

            res.status(500).json(response);
        }
    },

    sendGroupMessage: async (req, res) => {
        try {
            const { groupId, message } = req.body;

            logger.info(`📨 Send group message request received for ${groupId}`);

            // Validation
            if (!groupId || !message) {
                logger.warn('❌ Missing required fields: groupId or message');
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields',
                    message: 'groupId and message are required'
                });
            }

            if (typeof message !== 'string' || message.trim() === '') {
                logger.warn('❌ Invalid message format');
                return res.status(400).json({
                    success: false,
                    error: 'Invalid message format',
                    message: 'Message must be a non-empty string'
                });
            }

            // Check if WhatsApp is connected
            if (!whatsappService.isConnected) {
                logger.warn('❌ WhatsApp not connected');
                return res.status(503).json({
                    success: false,
                    error: 'Service unavailable',
                    message: 'WhatsApp is not connected. Please check connection status.'
                });
            }

            // Send group message
            const result = await whatsappService.sendGroupMessage(groupId, message.trim());

            logger.info(`✅ Group message sent successfully to ${groupId}`);

            const response = {
                success: true,
                data: {
                    groupId,
                    message: message.trim(),
                    status: 'sent',
                    timestamp: new Date().toISOString()
                },
                message: result.message
            };

            res.status(200).json(response);

        } catch (error) {
            logger.error('❌ Error in send group message controller:', error);

            const response = {
                success: false,
                error: 'Failed to send group message',
                message: error.message,
                timestamp: new Date().toISOString()
            };

            res.status(500).json(response);
        }
    },
    sendMediaMessage: async (req, res) => {
        try {
            const { to, media } = req.body;
            
            logger.info(`📨 Send media message to ${to}`);
            
            // Validation
            if (!to || !media) {
                return res.status(400).json({
                    success: false,
                    error: 'Missing required fields',
                    message: 'to and media are required'
                });
            }
            
            if (!media.type || !media.url) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid media format',
                    message: 'media.type and media.url are required'
                });
            }
            
            // Validate media type
            const validTypes = ['image', 'video', 'audio', 'document'];
            if (!validTypes.includes(media.type.toLowerCase())) {
                return res.status(400).json({
                    success: false,
                    error: 'Invalid media type',
                    message: `Unsupported media type: ${media.type}. Supported types: ${validTypes.join(', ')}`
                });
            }
            
            // Check if WhatsApp is connected
            if (!whatsappService.isConnected) {
                logger.warn('❌ WhatsApp not connected');
                return res.status(503).json({
                    success: false,
                    error: 'Service unavailable',
                    message: 'WhatsApp is not connected. Please check connection status.'
                });
            }

            // Send media message using instance manager
            const result = await whatsappService.sendMediaMessage( to, media);
            
            logger.info(`✅ ${media.type} media sent successfully to ${to}`);
            
            res.status(200).json({
                success: true,
                data: {
                    to,
                    mediaType: media.type,
                    mediaUrl: media.url,
                    caption: media.caption,
                    filename: media.filename,
                    messageId: result.messageId,
                    status: 'sent',
                    timestamp: new Date().toISOString()
                },
                message: `${media.type} media sent successfully`
            });
            
        } catch (error) {
            logger.error(`❌ Error sending media message from instance:`, error);
            res.status(500).json({
                success: false,
                error: 'Failed to send media message',
                message: error.message
            });
        }
    },
};

module.exports = messageController;
