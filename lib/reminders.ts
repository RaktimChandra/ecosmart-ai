export interface Reminder {
  id: string;
  title: string;
  message: string;
  type: 'recycling_day' | 'waste_collection' | 'learning_module' | 'streak' | 'custom';
  scheduledFor: Date;
  recurring: boolean;
  frequency?: 'daily' | 'weekly' | 'monthly';
  enabled: boolean;
  notified: boolean;
}

export class ReminderSystem {
  private static readonly STORAGE_KEY = 'ecosmart_reminders';

  static getReminders(): Reminder[] {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem(this.STORAGE_KEY);
    return saved ? JSON.parse(saved).map((r: any) => ({
      ...r,
      scheduledFor: new Date(r.scheduledFor)
    })) : this.getDefaultReminders();
  }

  static getDefaultReminders(): Reminder[] {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(8, 0, 0, 0);

    return [
      {
        id: '1',
        title: 'Recycling Day',
        message: 'Don\'t forget to take out your recycling today!',
        type: 'recycling_day',
        scheduledFor: tomorrow,
        recurring: true,
        frequency: 'weekly',
        enabled: true,
        notified: false
      },
      {
        id: '2',
        title: 'Daily Eco-Tip',
        message: 'Check your daily sustainability tip!',
        type: 'custom',
        scheduledFor: new Date(Date.now() + 86400000),
        recurring: true,
        frequency: 'daily',
        enabled: true,
        notified: false
      }
    ];
  }

  static saveReminders(reminders: Reminder[]): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(reminders));
    }
  }

  static addReminder(reminder: Omit<Reminder, 'id' | 'notified'>): void {
    const reminders = this.getReminders();
    const newReminder: Reminder = {
      ...reminder,
      id: Date.now().toString(),
      notified: false
    };
    reminders.push(newReminder);
    this.saveReminders(reminders);
  }

  static updateReminder(id: string, updates: Partial<Reminder>): void {
    const reminders = this.getReminders();
    const index = reminders.findIndex(r => r.id === id);
    if (index !== -1) {
      reminders[index] = { ...reminders[index], ...updates };
      this.saveReminders(reminders);
    }
  }

  static deleteReminder(id: string): void {
    const reminders = this.getReminders();
    const filtered = reminders.filter(r => r.id !== id);
    this.saveReminders(filtered);
  }

  static checkDueReminders(): Reminder[] {
    const reminders = this.getReminders();
    const now = new Date();
    const due = reminders.filter(r => 
      r.enabled && 
      !r.notified && 
      new Date(r.scheduledFor).getTime() <= now.getTime()
    );

    due.forEach(reminder => {
      this.sendNotification(reminder);
      
      if (reminder.recurring && reminder.frequency) {
        const nextDate = this.calculateNextOccurrence(reminder.scheduledFor, reminder.frequency);
        this.updateReminder(reminder.id, { 
          scheduledFor: nextDate, 
          notified: false 
        });
      } else {
        this.updateReminder(reminder.id, { notified: true });
      }
    });

    return due;
  }

  static calculateNextOccurrence(date: Date, frequency: 'daily' | 'weekly' | 'monthly'): Date {
    const next = new Date(date);
    switch (frequency) {
      case 'daily':
        next.setDate(next.getDate() + 1);
        break;
      case 'weekly':
        next.setDate(next.getDate() + 7);
        break;
      case 'monthly':
        next.setMonth(next.getMonth() + 1);
        break;
    }
    return next;
  }

  static sendNotification(reminder: Reminder): void {
    if (typeof window === 'undefined' || !('Notification' in window)) return;

    if (Notification.permission === 'granted') {
      new Notification(reminder.title, {
        body: reminder.message,
        icon: '/icon.svg',
        badge: '/icon.svg',
        tag: reminder.id,
        requireInteraction: false
      });
    }
  }

  static async requestPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  static initializeReminderCheck(): void {
    if (typeof window === 'undefined') return;

    setInterval(() => {
      this.checkDueReminders();
    }, 60000);

    this.checkDueReminders();
  }
}
