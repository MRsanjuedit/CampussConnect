import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { getUserMeetings } from '../../services/meetingService';
import Card from '../../components/common/Card';
import Loading from '../../components/common/Loading';
import { formatDateTime, isUpcoming, isPast } from '../../utils/dateUtils';

export default function MeetingListScreen({ navigation }) {
  const { userProfile } = useAuth();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // all, upcoming, past

  useEffect(() => {
    loadMeetings();
  }, []);

  const loadMeetings = async () => {
    if (!userProfile) return;

    setLoading(true);
    const result = await getUserMeetings(userProfile.uid);
    if (result.success) {
      setMeetings(result.data);
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMeetings();
    setRefreshing(false);
  };

  const getFilteredMeetings = () => {
    if (filter === 'upcoming') {
      return meetings.filter(m => isUpcoming(m.dateTime));
    } else if (filter === 'past') {
      return meetings.filter(m => isPast(m.dateTime));
    }
    return meetings;
  };

  const renderMeeting = ({ item }) => (
    <Card onPress={() => navigation.navigate('MeetingDetails', { meetingId: item.id })}>
      <View style={styles.meetingHeader}>
        <Text style={styles.meetingTitle}>{item.title}</Text>
        <View style={[
          styles.statusBadge,
          isUpcoming(item.dateTime) ? styles.upcomingBadge : styles.pastBadge
        ]}>
          <Text style={styles.statusText}>
            {isUpcoming(item.dateTime) ? 'Upcoming' : 'Past'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.meetingPurpose} numberOfLines={2}>
        {item.purpose}
      </Text>
      
      <View style={styles.meetingInfo}>
        <Text style={styles.infoIcon}>📅</Text>
        <Text style={styles.infoText}>{formatDateTime(item.dateTime)}</Text>
      </View>
      
      {item.location && (
        <View style={styles.meetingInfo}>
          <Text style={styles.infoIcon}>📍</Text>
          <Text style={styles.infoText}>{item.location}</Text>
        </View>
      )}
      
      <View style={styles.meetingInfo}>
        <Text style={styles.infoIcon}>👥</Text>
        <Text style={styles.infoText}>
          {item.participants?.length || 0} participants
        </Text>
      </View>
    </Card>
  );

  if (loading) {
    return <Loading message="Loading meetings..." />;
  }

  return (
    <View style={styles.container}>
      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.activeTab]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.activeText]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'upcoming' && styles.activeTab]}
          onPress={() => setFilter('upcoming')}
        >
          <Text style={[styles.filterText, filter === 'upcoming' && styles.activeText]}>
            Upcoming
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'past' && styles.activeTab]}
          onPress={() => setFilter('past')}
        >
          <Text style={[styles.filterText, filter === 'past' && styles.activeText]}>
            Past
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={getFilteredMeetings()}
        renderItem={renderMeeting}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📅</Text>
            <Text style={styles.emptyText}>No meetings found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 10,
    gap: 10,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeText: {
    color: '#fff',
  },
  listContent: {
    padding: 15,
  },
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  meetingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  upcomingBadge: {
    backgroundColor: '#4CAF50',
  },
  pastBadge: {
    backgroundColor: '#999',
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  meetingPurpose: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  meetingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  infoIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 15,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
