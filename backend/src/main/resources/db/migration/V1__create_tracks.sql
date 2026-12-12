CREATE TABLE tracks (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    sort_order INT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO tracks (slug, title, description, sort_order)
VALUES
    (
        'core-java',
        'Core Java',
        'Build muscle memory for Java syntax, streams, collections, records, and modern language idioms.',
        1
    ),
    (
        'spring-boot',
        'Spring Boot',
        'Practice writing REST controllers, dependency-injected services, validation DTOs, and Spring Data repositories.',
        2
    )
ON CONFLICT (slug) DO NOTHING;
