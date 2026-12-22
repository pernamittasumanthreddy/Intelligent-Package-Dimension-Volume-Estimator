from . import train_local_package_classifier

if __name__ == '__main__':
    metrics = train_local_package_classifier()
    print('Trained PackVision local package classifier:', metrics)
