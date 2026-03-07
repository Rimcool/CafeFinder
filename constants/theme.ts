export const Colors = {
  parchment: '#F5EBD2',
  espresso:  '#28180C',
  brickRed:  '#A03C14',
  mustard:   '#C88C28',
  taupe:     '#786446',
  border:    '#503718',
  cream:     '#FFFCF0',
  card:      '#FCF5E4',
  green:     '#326E32',
};

export const Typography = {
  displayLarge:  { fontSize: 28, fontWeight: 'bold'  as const, color: Colors.espresso },
  displaySmall:  { fontSize: 20, fontWeight: 'bold'  as const, color: Colors.espresso },
  bodyLarge:     { fontSize: 16, color: Colors.espresso },
  bodyMedium:    { fontSize: 14, color: Colors.espresso },
  labelMedium:   { fontSize: 13, fontWeight: 'bold'  as const, color: Colors.espresso },
  labelSmall:    { fontSize: 11, color: Colors.taupe },
  metaLarge:     { fontSize: 13, color: Colors.taupe, fontStyle: 'italic' as const },
  metaMedium:    { fontSize: 12, color: Colors.taupe },
};

export const Spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24,
};

export const Components = {
  card: {
    backgroundColor: Colors.card,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 4,
    padding: Spacing.lg,
  },
  input: {
    backgroundColor: Colors.cream,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 4,
    padding: 14,
    fontSize: 15,
    color: Colors.espresso,
  },
  button: {
    primary: {
      backgroundColor: Colors.brickRed,
      borderWidth: 2,
      borderColor: Colors.border,
      borderRadius: 4,
      padding: 16,
      alignItems: 'center' as const,
      marginBottom: 12,
    },
    secondary: {
      backgroundColor: Colors.parchment,
      borderWidth: 2,
      borderColor: Colors.border,
      borderRadius: 4,
      padding: 16,
      alignItems: 'center' as const,
      marginBottom: 12,
    },
    text: {
      color: Colors.cream,
      fontWeight: 'bold' as const,
      fontSize: 15,
      letterSpacing: 1,
    },
  },
  badge: {
    open:   { backgroundColor: Colors.green,    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 3 },
    closed: { backgroundColor: Colors.brickRed, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 3 },
    text:   { fontSize: 11, fontWeight: 'bold' as const, color: Colors.cream, letterSpacing: 0.5 },
  },
};