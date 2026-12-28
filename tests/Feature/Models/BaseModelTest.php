<?php

declare(strict_types=1);

use App\Models\BaseModel;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Relations\Relation;

/**
 * Minimal concrete model so the abstract BaseModel helpers can be exercised against the users table.
 */
#[Table(name: 'users')]
final class BaseModelFixture extends BaseModel {}

test('qName qualifies a column with the table name', function (): void {
    expect(BaseModelFixture::qName('email'))->toBe('users.email');
});

test('tName returns the table name', function (): void {
    expect(BaseModelFixture::tName())->toBe('users');
});

test('morphClass returns the morph map alias', function (): void {
    Relation::morphMap(['base-model-fixture' => BaseModelFixture::class]);

    expect(BaseModelFixture::morphClass())->toBe('base-model-fixture');
});

test('modelCacheKey builds a lowercase dotted key with an optional suffix', function (): void {
    expect(BaseModelFixture::modelCacheKey())->toBe('basemodelfixture')
        ->and(BaseModelFixture::modelCacheKey('list'))->toBe('basemodelfixture.list');
});

test('filter scopes add their constraint only when a value is given', function (string $scope, string $value, string $expectedSql, mixed $expectedBinding): void {
    $filtered = BaseModelFixture::query()->{$scope}('email', $value);

    expect($filtered->toSql())->toContain($expectedSql)
        ->and($filtered->getBindings())->toBe([$expectedBinding]);

    expect(BaseModelFixture::query()->{$scope}('email', '')->getBindings())->toBe([])
        ->and(BaseModelFixture::query()->{$scope}('email', null)->getBindings())->toBe([]);
})->with([
    'where' => ['filterWhere', 'a@b.test', '"email" = ?', 'a@b.test'],
    'date' => ['filterDate', '2026-12-27', 'strftime(\'%Y-%m-%d\', "email") = cast(? as text)', '2026-12-27'],
    'contain' => ['filterContain', 'abc', '"email" like ?', '%abc%'],
    'start with' => ['filterStartWith', 'abc', '"email" like ?', 'abc%'],
    'end with' => ['filterEndWith', 'abc', '"email" like ?', '%abc'],
]);
