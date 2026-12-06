from app.services.prediction_service import estimate


def compare(ml, cars: list) -> dict:
    results = [estimate(ml, car) for car in cars]
    prices = [result['predicted_price'] for result in results]
    base_price = prices[0]
    return {
        'cars': [{'input': car.model_dump(), 'result': result,
                  'difference_from_first': result['predicted_price']-base_price,
                  'difference_percentage_from_first': (result['predicted_price']-base_price)/base_price*100}
                 for car, result in zip(cars, results)],
        'reference_index': 0, 'currency': 'IDR',
        'highest_estimate_index': prices.index(max(prices)),
        'lowest_estimate_index': prices.index(min(prices)),
        'visualization': {'labels': [f'{car.brand} {car.model} ({car.production_year})' for car in cars],
                          'series': [{'name': 'Estimasi', 'values': prices},
                                     {'name': 'Penawaran', 'values': [car.offered_price for car in cars]}],
                          'unit': 'IDR'},
        'interpretation': 'Selisih penawaran = offered_price - estimasi; persentase dibagi estimasi × 100. '
                          'Status di atas/di bawah memakai tanda selisih, sama berarti selisih nol. '
                          'Posisi relatif bukan penilaian benar/salah harga. Jika estimasi seri, index pertama dipilih.',
    }
