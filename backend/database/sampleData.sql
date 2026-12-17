BEGIN;

-- Restaurant details
INSERT INTO
    restaurants (
        name,
        description,
        address,
        phone_number,
        email,
        opening_time,
        closing_time
    )
SELECT 'Terra & Thyme', 'An elegant dining experience offering fresh seafood, delicious pasta and vegetarian meals.', '100 Joubert Street, Polokwane, Limpopo', '065656777', 'info@terraandthyme.com', '09:00', '22:00'
WHERE
    NOT EXISTS (
        SELECT 1
        FROM restaurants
    );

-- Menu categories
INSERT INTO
    categories (
        restaurant_id,
        name,
        description
    )
SELECT r.id, c.name, c.description
FROM restaurants r
    CROSS JOIN (
        VALUES (
                'Starters', 'Light and delicious meals to begin your dining experience.'
            ), (
                'Seafood', 'Fresh seafood prepared with carefully selected ingredients.'
            ), (
                'Pasta', 'Classic pasta dishes with rich and flavourful sauces.'
            ), (
                'Vegetarian', 'Fresh and satisfying plant-based and vegetarian meals.'
            ), (
                'Desserts', 'Delicious sweet treats to complete your meal.'
            ), (
                'Beverages', 'Refreshing drinks and speciality beverages.'
            )
    ) AS c (name, description)
WHERE
    r.name = 'Terra & Thyme' ON CONFLICT DO NOTHING;

-- Menu items
INSERT INTO menu_items (category_id, name, description, price, is_available)
SELECT c.id, m.name, m.description, m.price, m.is_available
FROM categories c
JOIN restaurants r ON r.id = c.restaurant_id
JOIN (
    VALUES
        -- Starters
        ('Starters', 'Calamari Rings', 'Crispy calamari served with lemon and garlic aioli.', 89.00, TRUE),
        ('Starters', 'Garlic Prawns', 'Juicy prawns cooked in garlic butter and fresh herbs.', 115.00, TRUE),
        ('Starters', 'Bruschetta', 'Toasted bread topped with fresh tomatoes, basil and olive oil.', 65.00, TRUE),
        ('Starters', 'Creamy Mussels', 'Fresh mussels served in a creamy garlic sauce.', 105.00, TRUE),

-- Seafood
(
    'Seafood',
    'Grilled Salmon',
    'Grilled salmon fillet served with lemon butter sauce.',
    245.00,
    TRUE
),
(
    'Seafood',
    'Lemon Butter Hake',
    'Tender hake fillet finished with a lemon butter sauce.',
    165.00,
    TRUE
),
(
    'Seafood',
    'Grilled Prawns',
    'Grilled prawns seasoned with garlic, herbs and lemon.',
    225.00,
    TRUE
),
(
    'Seafood',
    'Seafood Platter',
    'A selection of prawns, calamari, mussels and grilled fish.',
    345.00,
    TRUE
),

-- Pasta
(
    'Pasta',
    'Seafood Linguine',
    'Linguine tossed with prawns, mussels and a tomato sauce.',
    195.00,
    TRUE
),
(
    'Pasta',
    'Prawn Alfredo',
    'Creamy Alfredo pasta served with succulent prawns.',
    185.00,
    TRUE
),
(
    'Pasta',
    'Mushroom Pasta',
    'Pasta with sauteed mushrooms and a creamy garlic sauce.',
    145.00,
    TRUE
),
(
    'Pasta',
    'Basil Pesto Pasta',
    'Pasta tossed in fresh basil pesto and cherry tomatoes.',
    135.00,
    TRUE
),

-- Vegetarian
(
    'Vegetarian',
    'Mushroom Risotto',
    'Creamy risotto prepared with mushrooms and vegetarian cheese.',
    155.00,
    TRUE
),
(
    'Vegetarian',
    'Grilled Vegetable Bowl',
    'Seasonal grilled vegetables served with quinoa.',
    125.00,
    TRUE
),
(
    'Vegetarian',
    'Halloumi Salad',
    'Grilled halloumi with fresh greens and cherry tomatoes.',
    115.00,
    TRUE
),
(
    'Vegetarian',
    'Stuffed Peppers',
    'Roasted peppers filled with rice, vegetables and herbs.',
    135.00,
    TRUE
),

-- Desserts
(
    'Desserts',
    'Chocolate Brownie',
    'Warm chocolate brownie served with vanilla ice cream.',
    75.00,
    TRUE
),
(
    'Desserts',
    'Cheesecake',
    'Creamy cheesecake served with a berry sauce.',
    85.00,
    TRUE
),
(
    'Desserts',
    'Tiramisu',
    'Coffee-flavoured dessert layered with mascarpone cream.',
    95.00,
    TRUE
),
(
    'Desserts',
    'Creme Brulee',
    'Vanilla custard topped with caramelised sugar.',
    85.00,
    FALSE
),

-- Beverages
('Beverages', 'Fresh Orange Juice', 'Freshly squeezed orange juice.', 45.00, TRUE),
        ('Beverages', 'Strawberry Mocktail', 'A refreshing strawberry and mint mocktail.', 65.00, TRUE),
        ('Beverages', 'Lemonade', 'Homemade lemonade served chilled.', 40.00, TRUE),
        ('Beverages', 'Iced Coffee', 'Chilled coffee served with milk and ice.', 55.00, TRUE)

) AS m(category_name, name, description, price, is_available)
ON c.name = m.category_name
WHERE r.name = 'Terra & Thyme'
ON CONFLICT DO NOTHING;

-- Sides included with meals
INSERT INTO
    sides (name, price, is_available)
VALUES ('French Fries', 0.00, TRUE),
    ('Mashed Potatoes', 0.00, TRUE),
    (
        'Seasonal Vegetables',
        0.00,
        TRUE
    ),
    ('Garden Salad', 0.00, TRUE),
    ('Herbed Rice', 0.00, TRUE),
    (
        'Roasted Potatoes',
        0.00,
        TRUE
    ),
    ('Coleslaw', 0.00, TRUE),
    ('Garlic Bread', 0.00, TRUE) ON CONFLICT DO NOTHING;

-- Additional meal options and drinks
INSERT INTO
    extras (name, price, is_available)
VALUES ('Extra Prawns', 55.00, TRUE),
    ('Extra Calamari', 45.00, TRUE),
    ('Extra Cheese', 20.00, TRUE),
    (
        'Extra Mushrooms',
        25.00,
        TRUE
    ),
    ('Avocado', 25.00, TRUE),
    (
        'Garlic Butter Sauce',
        15.00,
        TRUE
    ),
    (
        'Lemon Butter Sauce',
        15.00,
        TRUE
    ),
    (
        'Fresh Orange Juice',
        45.00,
        TRUE
    ),
    (
        'Strawberry Mocktail',
        65.00,
        TRUE
    ),
    ('Lemonade', 40.00, TRUE) ON CONFLICT DO NOTHING;

-- Assign sides to seafood meals
INSERT INTO
    menu_item_sides (menu_item_id, side_id)
SELECT m.id, s.id
FROM
    menu_items m
    JOIN categories c ON c.id = m.category_id
    JOIN restaurants r ON r.id = c.restaurant_id
    CROSS JOIN sides s
WHERE
    r.name = 'Terra & Thyme'
    AND c.name = 'Seafood'
    AND s.name IN (
        'French Fries',
        'Mashed Potatoes',
        'Seasonal Vegetables',
        'Garden Salad',
        'Herbed Rice',
        'Roasted Potatoes',
        'Coleslaw'
    ) ON CONFLICT DO NOTHING;

-- Assign sides to pasta meals
INSERT INTO
    menu_item_sides (menu_item_id, side_id)
SELECT m.id, s.id
FROM
    menu_items m
    JOIN categories c ON c.id = m.category_id
    JOIN restaurants r ON r.id = c.restaurant_id
    CROSS JOIN sides s
WHERE
    r.name = 'Terra & Thyme'
    AND c.name = 'Pasta'
    AND s.name IN (
        'Garlic Bread',
        'Garden Salad'
    ) ON CONFLICT DO NOTHING;

-- Assign sides to vegetarian meals
INSERT INTO
    menu_item_sides (menu_item_id, side_id)
SELECT m.id, s.id
FROM
    menu_items m
    JOIN categories c ON c.id = m.category_id
    JOIN restaurants r ON r.id = c.restaurant_id
    CROSS JOIN sides s
WHERE
    r.name = 'Terra & Thyme'
    AND c.name = 'Vegetarian'
    AND s.name IN (
        'Garden Salad',
        'Seasonal Vegetables',
        'Roasted Potatoes',
        'Herbed Rice'
    ) ON CONFLICT DO NOTHING;

-- Assign extras to seafood meals
INSERT INTO
    menu_item_extras (menu_item_id, extra_id)
SELECT m.id, e.id
FROM
    menu_items m
    JOIN categories c ON c.id = m.category_id
    JOIN restaurants r ON r.id = c.restaurant_id
    CROSS JOIN extras e
WHERE
    r.name = 'Terra & Thyme'
    AND c.name = 'Seafood'
    AND e.name IN (
        'Extra Prawns',
        'Extra Calamari',
        'Garlic Butter Sauce',
        'Lemon Butter Sauce',
        'Fresh Orange Juice',
        'Strawberry Mocktail',
        'Lemonade'
    ) ON CONFLICT DO NOTHING;

-- Assign extras to pasta meals
INSERT INTO
    menu_item_extras (menu_item_id, extra_id)
SELECT m.id, e.id
FROM
    menu_items m
    JOIN categories c ON c.id = m.category_id
    JOIN restaurants r ON r.id = c.restaurant_id
    CROSS JOIN extras e
WHERE
    r.name = 'Terra & Thyme'
    AND c.name = 'Pasta'
    AND e.name IN (
        'Extra Cheese',
        'Extra Mushrooms',
        'Fresh Orange Juice',
        'Strawberry Mocktail',
        'Lemonade'
    ) ON CONFLICT DO NOTHING;

-- Assign extras to vegetarian meals
INSERT INTO
    menu_item_extras (menu_item_id, extra_id)
SELECT m.id, e.id
FROM
    menu_items m
    JOIN categories c ON c.id = m.category_id
    JOIN restaurants r ON r.id = c.restaurant_id
    CROSS JOIN extras e
WHERE
    r.name = 'Terra & Thyme'
    AND c.name = 'Vegetarian'
    AND e.name IN (
        'Extra Cheese',
        'Extra Mushrooms',
        'Avocado',
        'Fresh Orange Juice',
        'Strawberry Mocktail',
        'Lemonade'
    ) ON CONFLICT DO NOTHING;

COMMIT;