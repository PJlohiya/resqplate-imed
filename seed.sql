insert into public.food_drops (title, venue, description, dietary_tags, remaining_qty, initial_qty, co2e_per_meal, water_liters_per_meal, expires_at)
values
  ('Paneer Tikka Biryani Boxes', 'Main Auditorium — Gate B', 'Fresh sealed lunch boxes left after the keynote panel. Includes raita.', array['Veg', 'Gluten-Free'], 18, 25, 2.80, 480, now() + interval '3 hours'),
  ('Mediterranean Falafel Wraps', 'Hackathon Hall — Table 4', 'Individually wrapped warm vegan wraps with hummus and pickled veggies.', array['Vegan'], 12, 20, 1.90, 340, now() + interval '95 minutes'),
  ('Iced Cold Brew & Oat Muffins', 'Student Innovation Lounge', 'Unopened cold brew flasks with blueberry oat muffins from the morning sprint.', array['Vegan', 'Ending Soon'], 7, 15, 1.10, 260, now() + interval '42 minutes'),
  ('Masala Khichdi & Curd Bowls', 'East Wing Canteen — Bay 2', 'Hot compostable bowls prepared for evening volunteers, freshly packed.', array['Veg', 'Gluten-Free'], 14, 18, 2.30, 410, now() + interval '4 hours'),
  ('Fresh Seasonal Fruit Cups', 'Mentor Zone — Desk C', 'Chilled watermelon, mango, and kiwi cups sealed for grab-and-go.', array['Vegan', 'Gluten-Free', 'Ending Soon'], 9, 20, 0.85, 190, now() + interval '55 minutes');

insert into public.profiles (user_id, display_name, role, karma_points, meals_rescued, co2e_saved_kg)
values
  ('seed-user-1', 'Aarav Kulkarni', 'rescuer', 650, 13, 29.40),
  ('seed-user-2', 'Meera Deshmukh', 'rescuer', 550, 11, 24.80),
  ('seed-user-3', 'Rohan Joshi', 'rescuer', 450, 9, 19.20)
on conflict (user_id) do nothing;
