import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Platform,
    TextInput,
    Linking,
    Modal,
    Alert
} from 'react-native';
import { theme } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

interface FAQItem {
    id: string;
    question: string;
    answer: string;
    category: string;
}

const FAQ_DATA: FAQItem[] = [
    {
        id: '1',
        category: 'Comparação',
        question: 'Como o Vrum compara os preços em tempo real?',
        answer: 'O Vrum calcula a distância rodoviária exata e o tempo estimado de viagem entre a sua origem e destino. Em seguida, aplica as tabelas de tarifas oficiais atualizadas da Uber, Bolt e serviços de trotinetes elétricas (incluindo tarifa base, preço por quilómetro, tempo e estimativa de tarifa dinâmica).',
    },
    {
        id: '2',
        category: 'Sustentabilidade',
        question: 'O que significa o selo Green / Eco 🌱?',
        answer: 'O selo Eco identifica veículos 100% elétricos (0g de CO₂/km), trotinetes ou veículos híbridos com emissões reduzidas (menos de 50g CO₂/km). Ao escolher opções Green, você ajuda a reduzir a poluição e pegada carbónica na sua cidade.',
    },
    {
        id: '3',
        category: 'Descontos',
        question: 'Como aplicar e usar cupões de desconto no Vrum?',
        answer: 'Vá a Definições > Métodos de Pagamento & Cupons e introduza um código promocional válido (ex: VRUM10 para 10% de desconto ou ECOFREE para 5€ de desconto em opções elétricas). O desconto será refletido automaticamente nos resultados de pesquisa.',
    },
    {
        id: '4',
        category: 'Deep Links',
        question: 'Como o Vrum abre as aplicações da Uber e da Bolt?',
        answer: 'Ao tocar numa opção de transporte, o Vrum utiliza Deep Links nativos que abrem a app oficial da Uber ou Bolt já com a morada de recolha e o destino preenchidos automaticamente. Se a aplicação não estiver instalada, você será direcionado para a App Store / Google Play Store.',
    },
    {
        id: '5',
        category: 'Preços',
        question: 'Os preços no Vrum são idênticos aos da app final?',
        answer: 'A nossa precisão média é de aproximadamente 95% em comparação com as apps finais. Pequenas variações podem ocorrer devido a picos repentinos de procura instantânea (Surge pricing extremo) nos servidores da operadora.',
    },
    {
        id: '6',
        category: 'Suporte',
        question: 'Como reportar um problema ou objeto perdido?',
        answer: 'Como a viagem é operada diretamente pela Uber ou Bolt, problemas com motoristas ou objetos perdidos devem ser reportados diretamente no histórico da respetiva aplicação que realizou a corrida.',
    },
];

export const HelpScreen = () => {
    const navigation = useNavigation();
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedId, setExpandedId] = useState<string | null>('1');
    const [isContactModalVisible, setIsContactModalVisible] = useState(false);
    const [contactSubject, setContactSubject] = useState('');
    const [contactMessage, setContactMessage] = useState('');

    const filteredFaqs = FAQ_DATA.filter(
        (faq) =>
            faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
            faq.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const handleSendSupportMessage = () => {
        if (!contactMessage.trim()) {
            Alert.alert('Erro', 'Por favor descreva a sua dúvida ou problema.');
            return;
        }

        const mailtoUrl = `mailto:suporte@vrum.app?subject=${encodeURIComponent(
            contactSubject || 'Dúvida Vrum'
        )}&body=${encodeURIComponent(contactMessage)}`;

        Linking.openURL(mailtoUrl).catch(() => {
            Alert.alert(
                'Mensagem Registada',
                'Obrigado pelo seu contacto! A equipa de suporte do Vrum responderá brevemente para suporte@vrum.app.'
            );
        });

        setIsContactModalVisible(false);
        setContactSubject('');
        setContactMessage('');
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Centro de Ajuda</Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Search Bar */}
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={theme.colors.subtext} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Como te podemos ajudar?"
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        placeholderTextColor={theme.colors.subtext}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={18} color={theme.colors.subtext} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Quick Topics */}
                <Text style={styles.sectionTitle}>PERGUNTAS FREQUENTES (FAQ)</Text>

                {filteredFaqs.map((faq) => {
                    const isExpanded = expandedId === faq.id;
                    return (
                        <TouchableOpacity
                            key={faq.id}
                            style={styles.faqCard}
                            onPress={() => toggleExpand(faq.id)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.faqHeader}>
                                <View style={{ flex: 1, marginRight: 8 }}>
                                    <Text style={styles.faqCategory}>{faq.category}</Text>
                                    <Text style={styles.faqQuestion}>{faq.question}</Text>
                                </View>
                                <Ionicons
                                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                                    size={20}
                                    color={theme.colors.primary}
                                />
                            </View>
                            {isExpanded && (
                                <View style={styles.faqBody}>
                                    <Text style={styles.faqAnswer}>{faq.answer}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                })}

                {filteredFaqs.length === 0 && (
                    <View style={styles.emptyFaq}>
                        <Ionicons name="search-outline" size={40} color={theme.colors.subtext} />
                        <Text style={styles.emptyFaqText}>Nenhum resultado encontrado para "{searchQuery}"</Text>
                    </View>
                )}

                {/* Contact Support CTA */}
                <TouchableOpacity
                    style={styles.contactButton}
                    onPress={() => setIsContactModalVisible(true)}
                    activeOpacity={0.8}
                >
                    <Ionicons name="chatbubbles-outline" size={22} color="#FFF" />
                    <Text style={styles.contactButtonText}>Falar com o Suporte Vrum</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Contact Support Modal */}
            <Modal visible={isContactModalVisible} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Contactar Suporte</Text>
                            <TouchableOpacity onPress={() => setIsContactModalVisible(false)}>
                                <Ionicons name="close" size={24} color={theme.colors.text} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <Text style={styles.formLabel}>Assunto</Text>
                            <TextInput
                                style={styles.formInput}
                                placeholder="Ex: Dúvida sobre preços, erro na app"
                                value={contactSubject}
                                onChangeText={setContactSubject}
                            />

                            <Text style={[styles.formLabel, { marginTop: 12 }]}>Mensagem</Text>
                            <TextInput
                                style={[styles.formInput, styles.formTextArea]}
                                placeholder="Descreva como o podemos ajudar..."
                                value={contactMessage}
                                onChangeText={setContactMessage}
                                multiline
                                numberOfLines={4}
                            />

                            <TouchableOpacity
                                style={styles.sendSupportBtn}
                                onPress={handleSendSupportMessage}
                            >
                                <Text style={styles.sendSupportBtnText}>Enviar Mensagem</Text>
                                <Ionicons name="send" size={16} color="#FFF" />
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: theme.spacing.m,
        paddingTop: Platform.OS === 'ios' ? 50 : 35,
        backgroundColor: theme.colors.card,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        ...theme.shadows.default,
    },
    backButton: {
        marginRight: theme.spacing.m,
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: theme.colors.text,
    },
    content: {
        flex: 1,
        padding: theme.spacing.m,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.card,
        paddingHorizontal: theme.spacing.m,
        height: 50,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.l,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        ...theme.shadows.default,
    },
    searchInput: {
        flex: 1,
        marginLeft: theme.spacing.s,
        fontSize: 15,
        color: theme.colors.text,
    },
    sectionTitle: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.subtext,
        letterSpacing: 0.8,
        marginBottom: theme.spacing.m,
    },
    faqCard: {
        backgroundColor: theme.colors.card,
        borderRadius: theme.borderRadius.m,
        padding: theme.spacing.m,
        marginBottom: theme.spacing.m,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        ...theme.shadows.default,
    },
    faqHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    faqCategory: {
        fontSize: 10,
        fontWeight: '700',
        color: theme.colors.primary,
        textTransform: 'uppercase',
        marginBottom: 2,
    },
    faqQuestion: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.text,
        lineHeight: 20,
    },
    faqBody: {
        marginTop: theme.spacing.s,
        paddingTop: theme.spacing.s,
        borderTopWidth: 1,
        borderTopColor: '#F5F5F5',
    },
    faqAnswer: {
        fontSize: 13,
        color: theme.colors.subtext,
        lineHeight: 19,
    },
    emptyFaq: {
        alignItems: 'center',
        paddingVertical: 30,
    },
    emptyFaqText: {
        fontSize: 14,
        color: theme.colors.subtext,
        marginTop: 8,
    },
    contactButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        marginTop: theme.spacing.m,
        marginBottom: theme.spacing.xl,
        gap: 8,
        ...theme.shadows.default,
    },
    contactButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: theme.colors.card,
        borderTopLeftRadius: theme.borderRadius.xl,
        borderTopRightRadius: theme.borderRadius.xl,
        padding: theme.spacing.l,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: theme.spacing.l,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.text,
    },
    formLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.subtext,
        marginBottom: 6,
    },
    formInput: {
        backgroundColor: '#F8F9FA',
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        paddingHorizontal: theme.spacing.m,
        paddingVertical: 10,
        fontSize: 14,
        color: theme.colors.text,
    },
    formTextArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    sendSupportBtn: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.primary,
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.l,
        marginTop: theme.spacing.l,
        marginBottom: theme.spacing.m,
        gap: 8,
    },
    sendSupportBtnText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: '700',
    },
});
